from rest_framework.permissions import BasePermission, SAFE_METHODS

from .models import User

R = User.Role

# Grupos de roles usados em toda a API.
# Usamos .value (string) para comparar diretamente com user.role.
ADMIN_ROLES = {R.ADMIN.value}

# Equipa paroquial: pode consultar os dados de todos os fiéis
STAFF_ROLES = {
    R.ADMIN.value,
    R.PADRE.value,
    R.SECRETARIO.value,
    R.TESOUREIRO.value,
    R.CATEQUISTA.value,
}

# Pode criar e editar membros
MEMBER_MANAGER_ROLES = {
    R.ADMIN.value,
    R.PADRE.value,
    R.SECRETARIO.value,
}

# Pode desativar membros
MEMBER_DELETE_ROLES = {
    R.ADMIN.value,
    R.PADRE.value,
}


def has_role(user, roles) -> bool:
    """True se o utilizador está autenticado e tem um dos roles.
    O superuser (createsuperuser) passa sempre, mesmo com role MEMBRO."""
    return bool(
        user
        and user.is_authenticated
        and (user.is_superuser or user.role in roles)
    )


class IsAdmin(BasePermission):
    message = "Apenas administradores podem fazer esta ação."

    def has_permission(self, request, view):
        return has_role(request.user, ADMIN_ROLES)


class IsParishStaff(BasePermission):
    message = "Esta área é reservada à equipa paroquial."

    def has_permission(self, request, view):
        return has_role(request.user, STAFF_ROLES)


class CanManageMembers(BasePermission):
    """
    - GET: qualquer utilizador autenticado. O que cada um VÊ é limitado
      pelo get_queryset da view (um MEMBRO só vê o próprio registo).
    - POST / PUT / PATCH: ADMIN, PADRE, SECRETARIO.
    - DELETE: ADMIN, PADRE.
    """

    def has_permission(self, request, view):
        user = request.user

        if not (user and user.is_authenticated):
            return False

        if request.method in SAFE_METHODS:
            return True

        if request.method == "DELETE":
            self.message = "Apenas o padre ou um administrador pode desativar membros."
            return has_role(user, MEMBER_DELETE_ROLES)

        self.message = "Apenas a secretaria, o padre ou um administrador pode alterar membros."
        return has_role(user, MEMBER_MANAGER_ROLES)

class IsMemberManager(BasePermission):
    message = "Apenas a secretaria, o padre ou um administrador pode convidar membros."

    def has_permission(self, request, view):
        return has_role(request.user, MEMBER_MANAGER_ROLES)

# ---------- Finanças (acrescentar no fim de accounts/permissions.py) ----------

FINANCE_ROLES = {
    R.ADMIN.value,
    R.PADRE.value,
    R.TESOUREIRO.value,
}

FINANCE_DELETE_ROLES = {
    R.ADMIN.value,
    R.TESOUREIRO.value,
}


class IsFinanceTeam(BasePermission):
    """Tesouraria: ver e registar = admin, padre, tesoureiro. Apagar = admin, tesoureiro."""

    def has_permission(self, request, view):
        if request.method == "DELETE":
            self.message = "Só o tesoureiro ou um administrador pode apagar registos financeiros."
            return has_role(request.user, FINANCE_DELETE_ROLES)
        self.message = "Esta área é reservada à tesouraria, ao padre e aos administradores."
        return has_role(request.user, FINANCE_ROLES)


class FinanceWriteOwnRead(BasePermission):
    """Contribuições: qualquer pessoa autenticada lê (o queryset mostra só as suas);
    registar e editar = tesouraria; apagar = admin, tesoureiro."""

    def has_permission(self, request, view):
        user = request.user
        if not (user and user.is_authenticated):
            return False
        if request.method in SAFE_METHODS:
            return True
        if request.method == "DELETE":
            self.message = "Só o tesoureiro ou um administrador pode apagar contribuições."
            return has_role(user, FINANCE_DELETE_ROLES)
        self.message = "Só a tesouraria, o padre ou um administrador pode registar contribuições."
        return has_role(user, FINANCE_ROLES)