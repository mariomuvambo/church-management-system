# Paróquia de demonstração

Uma paróquia **fictícia e completa** para capturas de ecrã, vídeos e apresentações
(LinkedIn, reuniões com paróquias e dioceses). Nenhuma pessoa real aparece.

O comando `seed_demo` cria:

- 45 membros com nomes moçambicanos inventados, alguns inativos;
- sacramentos (batismos, primeiras comunhões, crismas, matrimónios) com livro, folha e número;
- 5 grupos (coro, jovens, catequistas, Legião de Maria, vicentinos) com líderes;
- 8 eventos, passados e futuros, com inscrições e presenças;
- 7 meses de dízimos e ofertórios (dinheiro, M-Pesa, e-Mola, transferência);
- despesas mensais, 3 metas com contributos, e 6 certidões;
- 2 pedidos de acesso pendentes (um por email, outro pelo Google).

Todos os emails usam o domínio fictício `exemplo.demo`, que não existe.

## Regra de segurança

O comando **só corre** numa base de dados com `demo` no nome, com o `DEBUG` ligado, e
vazia. Nunca corre na base de dados do servidor nem na de desenvolvimento.

## 1. Criar a base de dados de demonstração (uma vez)

Com o Docker Desktop aberto, na raiz do projeto:

```powershell
docker compose up -d
docker compose exec db createdb -U postgres paroquia_demo
docker compose exec -e DB_NAME=paroquia_demo backend python manage.py migrate
docker compose exec -e DB_NAME=paroquia_demo backend python manage.py seed_demo
```

No fim, o comando mostra o resumo e as contas de demonstração:

| Papel | Email | Senha |
|---|---|---|
| Admin | `admin@exemplo.demo` | `Demo!Paroquia2026` |
| Padre | `padre@exemplo.demo` | `Demo!Paroquia2026` |
| Secretaria | `secretaria@exemplo.demo` | `Demo!Paroquia2026` |
| Tesoureiro | `tesoureiro@exemplo.demo` | `Demo!Paroquia2026` |
| Catequista | `catequista@exemplo.demo` | `Demo!Paroquia2026` |
| Membro | `maria.machava@exemplo.demo` | `Demo!Paroquia2026` |

## 2. Ligar o servidor de demonstração (cada vez que for usar)

Corre **ao lado** do servidor de desenvolvimento, na porta **8001**, com a base de dados
de demonstração e uma pasta própria no Cloudinary:

```powershell
docker compose run --rm -p 8001:8000 -e DB_NAME=paroquia_demo -e CLOUDINARY_FOLDER=paroquia-demo backend python manage.py runserver 0.0.0.0:8000
```

Deixe esta janela aberta enquanto usa a demonstração. Para parar: **Ctrl+C**.

## 3. Pôr a app de desenvolvimento a falar com a demonstração

No `mobile/.env`, comente o endereço atual e use a porta 8001, com o IP do computador
(`ipconfig`, linha **IPv4 Address**):

```
# EXPO_PUBLIC_API_URL=http://192.168.x.x:8000/api
EXPO_PUBLIC_API_URL=http://192.168.x.x:8001/api
```

```powershell
cd mobile
npx expo start --dev-client -c
```

Entre com uma das contas de demonstração. No fim, volte a pôr a porta 8000.

## 4. Dicas para as capturas e o vídeo

- **Admin**: painel inicial, membros, pedidos de acesso (há 2 à espera), certidões.
- **Tesoureiro**: aba Finanças (navegue pelos meses), relatório e o PDF, metas.
- **Membro** (Maria Machava): as suas contribuições e recibos, as suas certidões, eventos.
- Adicione um **cartaz** a 2 ou 3 eventos futuros antes de filmar: a lista fica muito mais bonita.
- Abra uma certidão em PDF e leia o **QR** com outro telemóvel: mostra a verificação de autenticidade.
- No telemóvel, ative o **Não incomodar**, para as notificações pessoais não aparecerem no vídeo.

## Recomeçar do zero

```powershell
docker compose exec db dropdb -U postgres paroquia_demo
docker compose exec db createdb -U postgres paroquia_demo
docker compose exec -e DB_NAME=paroquia_demo backend python manage.py migrate
docker compose exec -e DB_NAME=paroquia_demo backend python manage.py seed_demo
```

Os dados são sempre os mesmos (o comando usa uma semente fixa), por isso as capturas
podem ser refeitas iguais.