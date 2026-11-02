# Cópias de segurança da base de dados

Todas as noites, às **03:00 de Maputo**, o GitHub faz uma cópia completa da base de dados
do Neon, cifra-a e guarda-a durante **30 dias**. O pipeline está em
`.github/workflows/backup.yml`.

## Onde estão as cópias

GitHub → separador **Actions** → **Cópia de segurança da base de dados** → abrir uma execução
→ em baixo, **Artifacts** → `copia-AAAA-MM-DD_HHMM`.

Se uma cópia falhar, o GitHub envia um email.

## Fazer uma cópia agora (à mão)

Actions → **Cópia de segurança da base de dados** → **Run workflow** → **Run workflow**.

Faça sempre uma cópia à mão **antes** de uma alteração arriscada (migrações grandes,
importação de dados antigos).

## Os dois segredos

Em GitHub → **Settings → Secrets and variables → Actions**:

| Segredo | O que é |
|---|---|
| `BACKUP_DATABASE_URL` | O endereço do Neon (`postgresql://...?sslmode=require`) |
| `BACKUP_PASSPHRASE` | A palavra-passe que cifra as cópias |

> **A palavra-passe das cópias tem de ficar guardada noutro sítio** (por exemplo, num
> gestor de palavras-passe e num papel no cofre da paróquia). Sem ela, as cópias
> **não se conseguem abrir**, e o GitHub não deixa ver o valor de um segredo depois de gravado.

## Recuperar uma cópia (no computador, com o Docker)

> A base de dados do Neon está no **PostgreSQL 18**. Todas as ferramentas usadas na
> recuperação têm de ser dessa versão.

1. Descarregue o artifact (vem num `.zip`) e extraia o ficheiro `paroquia_AAAA-MM-DD_HHMM.dump.enc`
   para a pasta do projeto.

2. Decifre-o com o `openssl` que vem com o Git para Windows:

   ```powershell
   $env:BACKUP_PASSPHRASE = Read-Host "Palavra-passe das cópias"
   & "C:\Program Files\Git\usr\bin\openssl.exe" enc -d -aes-256-cbc -pbkdf2 -iter 200000 `
       -in paroquia_AAAA-MM-DD_HHMM.dump.enc -out paroquia.dump -pass env:BACKUP_PASSPHRASE
   Remove-Item Env:BACKUP_PASSPHRASE
   ```

3. Restaure num **PostgreSQL 18 temporário**, a mesma versão do Neon. A cópia feita pela
   versão 18 só se abre com as ferramentas da versão 18, e a base de dados do Docker do
   projeto é a 16. Este container é separado de tudo e apaga-se no fim:

   ```powershell
   docker run -d --name teste_restauro -e POSTGRES_PASSWORD=teste postgres:18
   docker cp paroquia.dump teste_restauro:/tmp/paroquia.dump
   docker exec teste_restauro sh -c "until pg_isready -U postgres -q; do sleep 1; done"
   docker exec teste_restauro createdb -U postgres paroquia
   docker exec teste_restauro pg_restore -U postgres -d paroquia --no-owner --no-privileges /tmp/paroquia.dump
   ```

4. Confirme que os dados estão lá, e apague o container:

   ```powershell
   docker exec teste_restauro psql -U postgres -d paroquia -c "SELECT count(*) AS membros FROM members_member;"
   docker exec teste_restauro psql -U postgres -d paroquia -c "SELECT count(*) AS contribuicoes FROM contributions_contribution;"
   docker rm -f teste_restauro
   ```

5. Apague o ficheiro `paroquia.dump` decifrado quando terminar: tem dados pessoais.

## Repor o servidor a partir de uma cópia (só numa emergência)

Restaurar **por cima** da base de dados do servidor apaga o que lá estiver. Antes de o
fazer, faça uma cópia à mão do estado atual. A forma mais segura é criar um **branch novo
no Neon**, restaurar a cópia nele, confirmar os dados, e só depois apontar o
`DATABASE_URL` do Render para esse branch.

## Teste mensal

Uma cópia que nunca foi restaurada não é uma cópia de confiança. Uma vez por mês, faça os
passos 1 a 4 com a cópia mais recente.