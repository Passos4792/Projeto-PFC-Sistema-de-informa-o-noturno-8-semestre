# ELO — Sistema de Acompanhamento Educacional Individualizado

Projeto final do curso de **Sistemas de Informação (noturno)**, desenvolvido na **Universidade de Mogi das Cruzes** no segundo semestre de 2026.

O **ELO** apoia o acompanhamento educacional de crianças e adolescentes atípicos, aproximando **escola, professores e famílias**. Professores do AEE (Atendimento Educacional Especializado) cadastram atividades e metas, registram documentos pedagógicos (PEI, PAEE, estudo de caso e relatórios) e avaliam as entregas; responsáveis e alunos acompanham as atividades, enviam respostas e consultam os documentos publicados pela escola.

---

## Sumário

- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Arquitetura e estrutura de pastas](#arquitetura-e-estrutura-de-pastas)
- [Segurança](#segurança)
- [LGPD e proteção de crianças](#lgpd-e-proteção-de-crianças)
- [Como executar localmente](#como-executar-localmente)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Testes e verificação](#testes-e-verificação)
- [Comandos de manutenção](#comandos-de-manutenção)
- [Publicação no PythonAnywhere](#publicação-no-pythonanywhere)
- [Integração com o Google Agenda](#integração-com-o-google-agenda)
- [Limitações conhecidas e trabalhos futuros](#limitações-conhecidas-e-trabalhos-futuros)

---

## Funcionalidades

O sistema tem quatro perfis. O professor pode exercer funções diferentes para cada aluno (**AEE**, **regente** ou **acompanhante**), definidas na ficha de vínculos.

### Gestor
- Cadastro de professores, alunos e responsáveis (com ou sem login).
- Ficha de vínculos do aluno: responsável principal, responsáveis adicionais, professor AEE, regente e acompanhante.
- Opção "mesclar perfis", que permite ao responsável enviar atividades pelo aluno.
- Redefinição de senha e de autenticação em duas etapas (2FA) de outros usuários.
- Atendimento de pedidos de recuperação de senha.
- Consulta da **auditoria** (acessos, alterações, exportações e tentativas de login).
- Exportação em PDF do histórico pedagógico de aluno inativo (por até 5 anos).

### Professor
- **AEE:** cadastra metas (semanais, mensais, trimestrais, semestrais) e atividades com material de apoio, avalia entregas (aprovar ou pedir revisão), acompanha indicadores por aluno e por conteúdo.
- Documentos pedagógicos: **PEI** (AEE e regente), **PAEE** e **estudo de caso** (AEE), além de relatórios descritivos. Fluxo rascunho → finalizado → publicado para a família, com exportação em PDF.
- Atendimento de pedidos de senha dos seus alunos.

### Responsável
- Acompanha atividades, metas e progresso dos filhos vinculados.
- Envia respostas e arquivos (quando a escola ativa "mesclar perfis").
- Consulta documentos e relatórios **publicados** pela escola.
- Autoriza (e pode revogar) o acesso de filhos **menores de 12 anos**.
- Área de privacidade: exportar dados, revogar o aceite dos termos e encerrar a conta.

### Aluno
- Consulta atividades e metas, envia respostas, texto, fotos ou PDF para avaliação.
- Alunos menores de 12 anos só acessam após autorização específica do responsável.
- Conexão opcional com o **Google Agenda** para receber os prazos automaticamente.

### Recursos gerais
- Interface responsiva (computador, tablet e celular), com menu em gaveta e tabelas em formato de cartões em telas pequenas.
- Termos de Uso, Política de Privacidade e versão da política para alunos.
- Foto de perfil, troca de senha e "meus dados".

---

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Linguagem | Python 3.13 |
| Framework web | Django 5.2 (padrão MTV) |
| API | Django REST Framework 3.18 (autenticação por sessão) |
| Banco de dados | MySQL (PyMySQL) — SQLite em memória nos testes |
| PDFs | ReportLab |
| Imagens | Pillow (validação e redimensionamento) |
| 2FA | TOTP (Microsoft Authenticator ou similar) + `qrcode` |
| Criptografia | `cryptography` (Fernet) para segredos de 2FA e tokens do Google |
| Front-end | HTML, CSS e JavaScript sem frameworks; Chart.js para gráficos |
| Configuração | `python-dotenv` (`.env` fora do repositório) |
| Testes | `unittest`/Django TestCase + `coverage` |
| Hospedagem | PythonAnywhere |

Dependências com versões fixas em [`sistema-elo/requirements.txt`](sistema-elo/requirements.txt).

---

## Arquitetura e estrutura de pastas

```text
Projeto-PFC/
├── banco-de-dados-projeto/        # Scripts SQL de referência (criação e exemplos)
├── sistema-elo/
│   ├── configuracao/              # settings.py, urls.py, wsgi.py, asgi.py
│   ├── aplicacao/
│   │   ├── models/                # usuarios, vinculos, pedagogico, seguranca, google
│   │   ├── forms/                 # formulários (cadastros, contas, pedagógicos, documentos, filtros)
│   │   ├── views/                 # telas e API, separadas por assunto
│   │   ├── servicos/              # regras de negócio reutilizáveis
│   │   │   ├── acesso.py          # middleware de controle de acesso por perfil e vínculo
│   │   │   ├── duplo_fator.py     # 2FA, navegadores confiáveis e códigos de recuperação
│   │   │   ├── autorizacao_menores.py
│   │   │   ├── privacidade_contas.py
│   │   │   ├── auditoria.py
│   │   │   ├── limite_login.py
│   │   │   ├── exportacao_pdf.py
│   │   │   ├── google_calendar.py / sincronizacao_automatica.py
│   │   │   └── arquivos.py        # validação de anexos
│   │   ├── management/commands/   # comandos de manutenção
│   │   ├── migrations/
│   │   └── urls.py
│   ├── templates/                 # HTML (Django templates)
│   ├── static/aplicacao/          # CSS, JS, imagens
│   ├── testes/                    # suíte automatizada, organizada por área
│   ├── executar_testes.py         # roda os testes com cobertura e gera evidências
│   ├── verificar_pre_entrega.py   # verificação estática (rotas, templates, JS)
│   ├── requirements.txt
│   └── manage.py
├── .env.example                   # modelo para desenvolvimento
├── .env.producao.example          # modelo para produção
└── README.md
```

**Fluxo de uma requisição:** URL → middleware `ControleAcesso` (autenticação, 2FA, aceite dos termos, autorização de menores e permissão da rota) → view → serviços/modelos → template ou JSON.

---

## Segurança

- **Controle de acesso por perfil e vínculo** em cada requisição, com **negação por padrão**: toda rota precisa estar classificada na matriz de acesso (`servicos/acesso.py`). Os IDs nas URLs nunca são confiados: o sistema confere no banco se o usuário tem vínculo com o registro.
- **Senhas** com PBKDF2 (padrão do Django) e validadores de força, incluindo lista de senhas comuns.
- **Autenticação em duas etapas (TOTP)** obrigatória para gestor, professores e responsáveis, com proteção contra reuso de código, **códigos de recuperação** de uso único e opção de **confiar no navegador por 30 dias** (token guardado apenas em hash e invalidado se a senha mudar).
- **Limite de tentativas de login** por usuário + IP, por usuário e por IP, com bloqueio temporário.
- **Recuperação de senha sem e-mail**: o pedido vai ao professor AEE ou ao gestor, que confere a identidade e define uma senha temporária (troca obrigatória no próximo acesso).
- **Proteções web**: CSRF, Content-Security-Policy, HSTS, cookies `Secure`/`HttpOnly`/`SameSite`, `X-Frame-Options: DENY` e páginas autenticadas sem cache.
- **Anexos**: extensão, tamanho (até 8 MB) e assinatura real do arquivo (PDF, PNG, JPEG) validados; arquivos renomeados com UUID, guardados fora da área pública e entregues como download (`application/octet-stream` + `nosniff`). Fotos de perfil são regravadas pelo Pillow.
- **Auditoria** de logins, falhas, alterações, consultas sensíveis e exportações.
- **Segredos** (chave do Django, banco, Google) somente em variáveis de ambiente; o `.env` é ignorado pelo Git.
- **Django Admin** desativado em produção, a menos que se defina um caminho privativo (`ELO_ADMIN_PATH`).

---

## LGPD e proteção de crianças

- **Menores de 12 anos** (art. 14 da LGPD) só acessam após **autorização específica** de um responsável vinculado, que pode revogá-la a qualquer momento. A revogação dos termos pelo responsável bloqueia a criança imediatamente.
- **Aceite versionado** dos Termos de Uso e da Política de Privacidade; nova versão exige novo aceite.
- **Direitos do titular**: exportação dos dados em PDF, revogação do aceite e encerramento da conta (o responsável principal também pode encerrar a conta da criança).
- **Documentos pedagógicos** só aparecem para a família depois de **publicados**; rascunhos são internos.
- **Retenção**: os documentos de um aluno inativado ficam disponíveis por até **5 anos**; depois disso a consulta é bloqueada.
- **Exclusão**: o gestor só exclui cadastros sem histórico (as chaves `PROTECT` impedem apagar registros pedagógicos); nesse caso o login e o perfil também são removidos. Para manter o histórico sem acesso, usa-se "inativo".

---

## Como executar localmente

### Pré-requisitos
- Python 3.12 ou superior
- MySQL 8 (ou MariaDB compatível)
- Git

### Passo a passo (Windows / PowerShell)

```powershell
git clone https://github.com/Passos4792/Projeto-PFC-Sistema-de-informa-o-noturno-8-semestre.git
cd Projeto-PFC-Sistema-de-informa-o-noturno-8-semestre
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r sistema-elo\requirements.txt
```

1. **Crie o banco** no MySQL (há um script em `banco-de-dados-projeto/Criar Banco.sql`):
   ```sql
   CREATE DATABASE elo_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
2. **Configure o ambiente:** copie `.env.example` para `.env` na raiz do projeto e preencha as variáveis (veja a próxima seção). Para gerar a chave secreta:
   ```powershell
   python -c "import secrets; print(secrets.token_urlsafe(64))"
   ```
3. **Crie as tabelas:**
   ```powershell
   cd sistema-elo
   python manage.py migrate
   ```
4. **Crie o primeiro gestor** (a senha é pedida no terminal):
   ```powershell
   python manage.py ativar_conta gestor --gestor
   ```
5. **Inicie o servidor:**
   ```powershell
   python manage.py runserver
   ```
   Acesse <http://127.0.0.1:8000>. No primeiro login, o gestor troca a senha, aceita os termos e configura o 2FA.

---

## Variáveis de ambiente

| Variável | Descrição |
|---|---|
| `DJANGO_SECRET_KEY` | Chave secreta (mínimo 50 caracteres em produção). |
| `DJANGO_DEBUG` | `True` só em desenvolvimento. |
| `DJANGO_ALLOWED_HOSTS` | Domínios aceitos, separados por vírgula. |
| `DJANGO_HTTPS`, `DJANGO_HSTS_SECONDS`, `DJANGO_PROXY_HTTPS` | Configuração de HTTPS (ligar em produção). |
| `DJANGO_CSRF_TRUSTED_ORIGINS` | Origens confiáveis com `https://`. |
| `DJANGO_API_LIMITE` | Limite de requisições da API por usuário (ex.: `120/min`). |
| `DJANGO_LOG_ARQUIVO`, `DJANGO_LOG_NIVEL` | Arquivo e nível de log. |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT` | Conexão MySQL (em produção, usuário próprio e com senha). |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | Credenciais OAuth do Google Agenda (opcional). |
| `GOOGLE_TOKEN_ENCRYPTION_KEY` | Chave Fernet para criptografar os tokens do Google. |
| `ELO_ADMIN_PATH` | Caminho privativo do Django Admin em produção (vazio = desligado). |
| `ELO_ARQUIVO_ENV` | Caminho alternativo do arquivo `.env` (ex.: fora da pasta do projeto). |

Em produção (`DEBUG` desligado), o sistema **se recusa a iniciar** se detectar configuração insegura: chave fraca, banco sem senha, usuário `root`, HTTPS desligado em endereço público ou chave do Google inválida.

---

## Testes e verificação

A suíte tem **538 testes**, organizados por área em `sistema-elo/testes/` (atividades, auditoria, cadastros, contas, google, painéis, pedagógico, público, segurança e vínculos). Por padrão usa SQLite em memória e não toca no banco de produção; as chamadas ao Google são simuladas.

```powershell
cd sistema-elo
python executar_testes.py            # testes + cobertura (mínimo 88,67%) + evidências em relatorios_testes/
python executar_testes.py --mysql    # mesma suíte em um banco MySQL de teste isolado
python verificar_pre_entrega.py      # verificação estática: rotas, matriz de acesso, templates e JavaScript
```

Para rodar apenas os testes, sem cobertura:

```powershell
python manage.py test testes --settings=testes.configuracao
```

---

## Comandos de manutenção

| Comando | Para que serve |
|---|---|
| `python manage.py ativar_conta <usuario> [--gestor]` | Define senha de uma conta existente ou cria o primeiro gestor. |
| `python manage.py resetar_2fa <usuario> --identidade-conferida` | Remove o Authenticator de uma conta após conferência presencial. |
| `python manage.py limpar_registros [--auditoria-dias N] [--arquivos-orfaos] [--simular]` | Limpa controles de login vencidos, auditoria antiga (mínimo 30 dias) e anexos sem registro. |
| `python manage.py sincronizar_agenda [--usuario ID]` | Reconcilia as atividades com o Google Agenda das contas conectadas. |

---

## Publicação no PythonAnywhere

Os segredos ficam em um arquivo **fora** da pasta do projeto, carregado pelo arquivo WSGI. Para atualizar o site após um `git push`:

```bash
cd ~/ELO
git pull origin main
workon elo
cd sistema-elo
pip install -r requirements.txt      # quando houver dependência nova
python manage.py migrate
python manage.py collectstatic --noinput
```

Em seguida, clique em **Reload** na aba **Web**. Em caso de erro, consulte o **Error log** da mesma aba.

---

## Integração com o Google Agenda

Alunos e responsáveis podem conectar a própria conta Google; o ELO cria e atualiza eventos no calendário principal para atividades com prazo e os remove quando a atividade é cancelada ou excluída.

Para habilitar:
1. No Google Cloud Console, ative a **Google Calendar API** e crie credenciais **OAuth (aplicativo da Web)**.
2. Cadastre o URI de redirecionamento: `https://SEU_DOMINIO/google/retorno/`.
3. Preencha `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` e `GOOGLE_TOKEN_ENCRYPTION_KEY`:
   ```powershell
   python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
   ```

O fluxo usa OAuth 2.0 com PKCE e pede apenas o escopo de eventos (`calendar.events.owned`), sem acesso ao restante da conta. Os tokens ficam criptografados no banco.

---

## Limitações conhecidas e trabalhos futuros

- **Criptografia em repouso:** documentos pedagógicos e anexos ficam sem criptografia no banco e no disco (apenas segredos de 2FA e tokens do Google são criptografados).
- **Antivírus:** os anexos têm o formato validado, mas não passam por varredura antivírus.
- **Vínculo principal:** responsável e professor AEE ficam no mesmo registro; encerrar a conta do responsável também desativa o vínculo do AEE com o aluno.
- **Exclusão de atividade:** excluir uma atividade com entregas apaga as entregas; o recomendado é usar "Cancelar", que preserva o histórico.
- **Concorrência:** clique duplo no cadastro pode gerar erro; logins simultâneos na mesma rede podem gerar travamento no controle de tentativas.
- **Integração com o Google** é executada dentro da requisição; o ideal é uma fila em segundo plano.
- **Retenção:** após 5 anos a consulta é bloqueada, mas a eliminação definitiva depende da instituição.
- **Infraestrutura:** sem integração contínua e com deploy manual.

---

## Licença e uso

Projeto acadêmico, desenvolvido para fins de avaliação no curso de Sistemas de Informação da Universidade de Mogi das Cruzes. Os dados usados em testes e demonstrações são fictícios. A implantação em uma instituição real exige avaliação jurídica das bases legais de tratamento, política de backups e definição do encarregado de dados.
