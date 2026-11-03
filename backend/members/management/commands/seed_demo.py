"""
Paróquia fictícia para demonstrações (capturas de ecrã, vídeos, apresentações).

    python manage.py seed_demo

SEGURANÇA: só corre numa base de dados cujo nome contenha "demo", com o DEBUG ligado.
Assim nunca mistura pessoas inventadas com os dados reais de uma paróquia.
(--force salta esta verificação; é usado apenas pelos testes automáticos.)

Todos os nomes, telefones e emails são inventados. Os emails usam o domínio
reservado "exemplo.demo", que não existe, para nenhuma mensagem sair por engano.
"""
import random
from datetime import date, datetime, time, timedelta
from decimal import Decimal

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import connection, transaction
from django.utils import timezone

from accounts.models import User
from certificates.models import Certificate
from contributions.models import Contribution, ContributionCategory
from events.models import Event, EventParticipant
from finance.models import Expense, ExpenseCategory, FinancialGoal, GoalContribution
from groups.models import Group, GroupMember
from members.models import Member
from sacraments.models import Sacrament

DEMO_PASSWORD = "Demo!Paroquia2026"
DOMAIN = "exemplo.demo"

FIRST_M = ["António", "João", "Carlos", "Manuel", "Paulo", "Alberto", "Fernando", "Jorge", "Armando", "Domingos",
           "Ernesto", "Filipe", "Hélder", "Inácio", "Lourenço", "Mateus", "Nelson", "Samuel", "Tomás", "Zacarias"]
FIRST_F = ["Maria", "Ana", "Rosa", "Teresa", "Graça", "Helena", "Joana", "Lúcia", "Marta", "Celeste",
           "Esperança", "Fátima", "Isabel", "Judite", "Luísa", "Natércia", "Olga", "Rita", "Sara", "Vitória"]
LAST = ["Machava", "Cossa", "Sitoe", "Mondlane", "Nhantumbo", "Chissano", "Langa", "Mabunda", "Tembe", "Matsinhe",
        "Mucavele", "Zandamela", "Bila", "Mussa", "Chongo", "Macamo", "Nhaca", "Uamusse", "Cumbe", "Massinga"]
BAIRROS = ["Malhangalene", "Sommerschield", "Polana Caniço", "Alto Maé", "Maxaquene", "Chamanculo",
           "Mavalane", "Hulene", "Triunfo", "Zimpeto"]
PRIESTS = ["Pe. João Machava", "Pe. Alberto Cossa", "Pe. Manuel Tembe", "D. Francisco Langa"]


def has_field(model, name):
    return any(f.name == name for f in model._meta.get_fields())


def setf(obj, name, value):
    """Só preenche o campo se ele existir no modelo (os modelos podem ter evoluído)."""
    if has_field(type(obj), name):
        setattr(obj, name, value)


def aware(d, h=9, m=0):
    return timezone.make_aware(datetime.combine(d, time(h, m)))


class Command(BaseCommand):
    help = "Cria uma paróquia fictícia para demonstrações (só numa base de dados *demo*)."

    def add_arguments(self, parser):
        parser.add_argument("--force", action="store_true", help="Salta a verificação de segurança (só para testes).")

    def handle(self, *args, force=False, **options):
        db_name = connection.settings_dict.get("NAME", "")
        if not force:
            if not settings.DEBUG:
                raise CommandError("Recusado: o DEBUG está desligado. Este comando não corre em produção.")
            if "demo" not in str(db_name).lower():
                raise CommandError(
                    f'Recusado: a base de dados "{db_name}" não tem "demo" no nome. '
                    "Crie uma base de dados própria para a demonstração (ver docs/demonstracao.md)."
                )
            if Member.objects.exists():
                raise CommandError("Recusado: esta base de dados já tem membros. Use uma base de dados demo vazia.")

        random.seed(2026)  # sempre os mesmos dados, para as capturas serem repetíveis
        today = timezone.localdate()

        with transaction.atomic():
            users = self.create_users()
            members = self.create_members(users, today)
            sacraments = self.create_sacraments(members, users, today)
            self.create_groups(members, users)
            self.create_events(members, users, today)
            self.create_finance(members, users, today)
            self.create_certificates(sacraments, users)
            self.create_access_requests()

        self.stdout.write(self.style.SUCCESS("\nParóquia de demonstração criada."))
        self.stdout.write(f"  {Member.objects.count()} membros · {Sacrament.objects.count()} sacramentos · "
                          f"{Event.objects.count()} eventos · {Group.objects.count()} grupos")
        self.stdout.write(f"  {Contribution.objects.count()} contribuições · {Expense.objects.count()} despesas · "
                          f"{FinancialGoal.objects.count()} metas · {Certificate.objects.count()} certidões")
        self.stdout.write("\nContas (todas com a senha " + self.style.WARNING(DEMO_PASSWORD) + "):")
        for role, email in [("Admin", f"admin@{DOMAIN}"), ("Padre", f"padre@{DOMAIN}"),
                            ("Secretaria", f"secretaria@{DOMAIN}"), ("Tesoureiro", f"tesoureiro@{DOMAIN}"),
                            ("Catequista", f"catequista@{DOMAIN}"), ("Membro", f"maria.machava@{DOMAIN}")]:
            self.stdout.write(f"  {role:<11} {email}")

    # ------------------------------------------------------------------ contas
    def create_users(self):
        def make(email, role, first, last):
            u = User.objects.create_user(username=email.split("@")[0].replace(".", "_"), email=email,
                                         password=DEMO_PASSWORD, role=role, first_name=first, last_name=last)
            setf(u, "email_notifications", False)
            u.save()
            return u

        return {
            "admin": make(f"admin@{DOMAIN}", "ADMIN", "Ana", "Administradora"),
            "padre": make(f"padre@{DOMAIN}", "PADRE", "João", "Machava"),
            "secretaria": make(f"secretaria@{DOMAIN}", "SECRETARIO", "Lúcia", "Tembe"),
            "tesoureiro": make(f"tesoureiro@{DOMAIN}", "TESOUREIRO", "Carlos", "Mondlane"),
            "catequista": make(f"catequista@{DOMAIN}", "CATEQUISTA", "Rosa", "Sitoe"),
            "membro": make(f"maria.machava@{DOMAIN}", "MEMBRO", "Maria", "Machava"),
        }

    # ------------------------------------------------------------------ membros
    def create_members(self, users, today):
        members = []
        # Os membros com conta na app vêm primeiro
        linked = [("Maria", "Machava", "F", users["membro"]), ("João", "Machava", "M", users["padre"]),
                  ("Lúcia", "Tembe", "F", users["secretaria"]), ("Carlos", "Mondlane", "M", users["tesoureiro"]),
                  ("Rosa", "Sitoe", "F", users["catequista"])]
        people = [(f, l, g, u) for f, l, g, u in linked]
        for i in range(40):
            g = random.choice("MF")
            first = random.choice(FIRST_M if g == "M" else FIRST_F)
            people.append((first, random.choice(LAST), g, None))

        for idx, (first, last, gender, user) in enumerate(people):
            m = Member(first_name=first, last_name=last, gender=gender, user=user)
            slug = f"{first}.{last}".lower().replace("á", "a").replace("é", "e").replace("í", "i") \
                .replace("ó", "o").replace("ú", "u").replace("ç", "c").replace("ã", "a").replace("õ", "o") \
                .replace("ê", "e").replace("â", "a").replace("ô", "o")
            email = user.email if user else (f"{slug}{idx}@{DOMAIN}" if idx % 3 == 0 else "")
            if not email and has_field(Member, "email"):
                f = Member._meta.get_field("email")
                if f.unique:
                    email = None if f.null else f"{slug}{idx}@{DOMAIN}"
            setf(m, "email", email)
            setf(m, "phone", f"8{random.choice('4567')} {random.randint(100, 999)} {random.randint(1000, 9999)}")
            setf(m, "address", f"Bairro {random.choice(BAIRROS)}, Maputo")
            age_days = random.randint(8, 75) * 365 + random.randint(0, 364)
            setf(m, "birth_date", today - timedelta(days=age_days))
            setf(m, "date_of_birth", today - timedelta(days=age_days))
            setf(m, "active", idx % 15 != 7)  # alguns inativos, como numa paróquia real
            m.save()
            members.append(m)

        # Datas de inscrição espalhadas pelos últimos 18 meses (para o gráfico de crescimento)
        if has_field(Member, "created_at"):
            for m in members:
                joined = aware(today - timedelta(days=random.randint(0, 540)))
                Member.objects.filter(pk=m.pk).update(created_at=joined)
        return members

    # ------------------------------------------------------------------ sacramentos
    def create_sacraments(self, members, users, today):
        created = []
        book_number = {"BAPTISM": 300, "COMMUNION": 120, "CONFIRMATION": 80, "MARRIAGE": 40}

        def add(member, kind, when, book):
            book_number[kind] += 1
            s = Sacrament(member=member, sacrament_type=kind, date=when, celebrant=random.choice(PRIESTS))
            setf(s, "book", str(book))
            setf(s, "page", str(random.randint(1, 180)))
            setf(s, "number", str(book_number[kind]))
            setf(s, "created_by", users["secretaria"])
            s.save()
            created.append(s)

        for m in members:
            birth = getattr(m, "birth_date", None) or getattr(m, "date_of_birth", None) or (today - timedelta(days=30 * 365))
            age = (today - birth).days // 365
            if random.random() < 0.9:
                add(m, "BAPTISM", min(birth + timedelta(days=random.randint(30, 400)), today - timedelta(days=10)), 12)
            if age >= 10 and random.random() < 0.75:
                add(m, "COMMUNION", min(birth + timedelta(days=365 * 9 + random.randint(0, 600)), today - timedelta(days=10)), 7)
            if age >= 15 and random.random() < 0.55:
                add(m, "CONFIRMATION", min(birth + timedelta(days=365 * 15 + random.randint(0, 900)), today - timedelta(days=10)), 4)
            if age >= 25 and random.random() < 0.3:
                add(m, "MARRIAGE", min(birth + timedelta(days=365 * 26 + random.randint(0, 2000)), today - timedelta(days=10)), 2)
        return created

    # ------------------------------------------------------------------ grupos
    def create_groups(self, members, users):
        data = [
            ("Coro Paroquial", "Anima as missas de domingo e as grandes festas.", "Sábados às 15h00, na igreja"),
            ("Jovens Unidos em Cristo", "Formação, retiros e voluntariado para jovens dos 15 aos 30 anos.", "Domingos às 14h00, no salão"),
            ("Catequistas", "Preparação das crianças para a Primeira Comunhão e o Crisma.", "Quartas às 18h00"),
            ("Legião de Maria", "Oração e visitas aos doentes e idosos do bairro.", "Terças às 17h00"),
            ("Conferência Vicentina", "Apoio às famílias mais necessitadas da comunidade.", "Primeira sexta de cada mês"),
        ]
        active = [m for m in members if getattr(m, "active", True)]
        for name, desc, meeting in data:
            g = Group(name=name, description=desc)
            setf(g, "meeting_info", meeting)
            setf(g, "created_by", users["secretaria"])
            g.save()
            chosen = random.sample(active, k=random.randint(6, 12))
            for i, m in enumerate(chosen):
                GroupMember.objects.create(group=g, member=m, leadership=(i == 0))

    # ------------------------------------------------------------------ eventos
    def create_events(self, members, users, today):
        data = [
            (-40, 10, "Festa de São João Baptista", "Igreja paroquial", 4),
            (-21, 15, "Retiro dos Jovens", "Centro de Retiros da Namaacha", 30),
            (-10, 18, "Reunião do Conselho Paroquial", "Salão paroquial", 2),
            (-3, 7, "Missa pelos Doentes", "Igreja paroquial", 1),
            (4, 18, "Vigília de Oração", "Igreja paroquial", 3),
            (9, 9, "Encontro de Catequistas", "Salão paroquial", 4),
            (16, 8, "Missa das Famílias", "Igreja paroquial", 2),
            (30, 9, "Peregrinação a Namaacha", "Santuário de Nossa Senhora de Fátima, Namaacha", 10),
        ]
        active = [m for m in members if getattr(m, "active", True)]
        for days, hour, title, place, duration in data:
            start = aware(today + timedelta(days=days), hour)
            e = Event(title=title, location=place, start_date=start, end_date=start + timedelta(hours=duration))
            setf(e, "description", f"{title}. Todos são bem-vindos.")
            setf(e, "organizer", "Secretaria paroquial")
            setf(e, "created_by", users["secretaria"])
            if has_field(Event, "status"):
                options = [c[0] for c in (Event._meta.get_field("status").choices or [])]
                wanted = ["COMPLETED", "DONE", "FINISHED"] if days < 0 else ["PLANNED", "SCHEDULED", "OPEN"]
                for value in wanted:
                    if value in options:
                        e.status = value
                        break
            e.save()
            for m in random.sample(active, k=random.randint(5, 15)):
                p = EventParticipant(event=e, member=m)
                setf(p, "attended", days < 0 and random.random() < 0.8)
                p.save()

    # ------------------------------------------------------------------ finanças
    def create_finance(self, members, users, today):
        cats = {n: ContributionCategory.objects.create(name=n, description=d) for n, d in [
            ("Dízimo", "Contribuição regular dos fiéis"),
            ("Ofertório", "Ofertas recolhidas nas missas"),
            ("Campanha da Quaresma", "Campanha solidária anual"),
        ]}
        methods = ["CASH", "MPESA", "EMOLA", "BANK"]
        givers = [m for m in members if getattr(m, "active", True)][:28]
        for month_back in range(6, -1, -1):
            first = (today.replace(day=1) - timedelta(days=30 * month_back)).replace(day=1)
            for m in random.sample(givers, k=random.randint(12, 20)):
                day = min(first + timedelta(days=random.randint(0, 27)), today)
                c = Contribution(member=m, category=cats["Dízimo"], contribution_date=day,
                                 amount=Decimal(random.choice([200, 300, 500, 500, 750, 1000, 1500, 2000])),
                                 payment_method=random.choice(methods))
                setf(c, "created_by", users["tesoureiro"])
                c.save()
            for _ in range(4):
                day = min(first + timedelta(days=random.choice([6, 13, 20, 27])), today)
                c = Contribution(member=random.choice(givers), category=cats["Ofertório"], contribution_date=day,
                                 amount=Decimal(random.randint(25, 80) * 100), payment_method="CASH",
                                 notes="Ofertório da missa de domingo")
                setf(c, "created_by", users["tesoureiro"])
                c.save()

        ecats = {n: ExpenseCategory.objects.create(name=n) for n in ["Energia e água", "Manutenção", "Liturgia", "Ação social"]}
        for month_back in range(6, -1, -1):
            first = (today.replace(day=1) - timedelta(days=30 * month_back)).replace(day=1)
            for cat, desc, lo, hi, supplier in [
                ("Energia e água", "Conta de energia", 2800, 4200, "EDM"),
                ("Energia e água", "Conta da água", 700, 1100, "Águas da Região"),
                ("Liturgia", "Hóstias, vinho e velas", 900, 1600, "Livraria Paulinas"),
                ("Ação social", "Cestas básicas para famílias", 3000, 6000, "Mercado Grossista"),
            ]:
                day = min(first + timedelta(days=random.randint(2, 25)), today)
                e = Expense(category=ecats[cat], description=desc, amount=Decimal(random.randint(lo, hi)),
                            expense_date=day, supplier=supplier, invoice_number=f"FT {day.year}/{random.randint(1000, 9999)}")
                setf(e, "created_by", users["tesoureiro"])
                e.save()
        Expense.objects.create(category=ecats["Manutenção"], description="Reparação do telhado da sacristia",
                               amount=Decimal("18500"), expense_date=today - timedelta(days=45),
                               supplier="Construções Machava, Lda", invoice_number="FT 2026/0412")

        for title, target, deadline, gifts in [
            ("Novo sistema de som da igreja", "45000", today + timedelta(days=60), [("Família Cossa", 10000), ("Grupo de jovens", 7500), ("Anónimo", 5000), ("Coro paroquial", 6000)]),
            ("Pintura exterior da capela", "80000", today + timedelta(days=200), [("Família Mondlane", 15000), ("Anónimo", 8000)]),
            ("Apoio ao lar de idosos", "15000", today + timedelta(days=20), [("Conferência Vicentina", 9000), ("Legião de Maria", 6500)]),
        ]:
            g = FinancialGoal.objects.create(title=title, target_amount=Decimal(target), deadline=deadline,
                                             created_by=users["tesoureiro"])
            for who, amount in gifts:
                GoalContribution.objects.create(goal=g, amount=Decimal(amount), contributor_name=who)
            g.current_amount = sum((Decimal(a) for _, a in gifts), Decimal("0"))
            g.save(update_fields=["current_amount"])

    # ------------------------------------------------------------------ certidões
    def create_certificates(self, sacraments, users):
        kinds = {"BAPTISM", "COMMUNION", "CONFIRMATION", "MARRIAGE"}
        for s in [s for s in sacraments if s.sacrament_type in kinds][:6]:
            Certificate.objects.create(member=s.member, certificate_type=s.sacrament_type, sacrament=s,
                                       observations="Para fins de catequese.", issued_by=users["secretaria"])

    # ------------------------------------------------------------------ pedidos de acesso
    def create_access_requests(self):
        if not has_field(User, "approval_status"):
            return
        for first, last, note, provider in [
            ("Natércia", "Uamusse", "Sou do coro, comunidade de Malhangalene.", "EMAIL"),
            ("Hélder", "Nhaca", "Quero participar no grupo de jovens.", "GOOGLE"),
        ]:
            u = User.objects.create_user(
                username=f"{first}_{last}".lower().replace("é", "e").replace("ç", "c"),
                email=f"{first}.{last}@{DOMAIN}".lower().replace("é", "e").replace("ç", "c"),
                password=DEMO_PASSWORD, first_name=first, last_name=last, role="MEMBRO", is_active=False,
            )
            u.approval_status = "PENDING"
            setf(u, "auth_provider", provider)
            setf(u, "signup_note", note)
            u.save()