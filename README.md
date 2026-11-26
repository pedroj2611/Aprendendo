# 🧮 Calculadora Web Moderna (ASP.NET Core Minimal API + Front-end Dark Mode)

Uma aplicação completa e elegante de **Calculadora Web**, desenvolvida com **C# (ASP.NET Core Minimal API)** no back-end e **HTML5, CSS3 moderno e Vanilla JavaScript** no front-end.

---

## ✨ Funcionalidades

### 🖥️ Back-end (ASP.NET Core)
- **Minimal API C#**: Arquitetura leve, performática e direta.
- **Endpoint `POST /api/calcular`**:
  - Aceita dois números e o operador (`+`, `-`, `*`, `/`, `%`).
  - Retorna o resultado e a expressão calculada em formato JSON.
  - Tratamento de exceções e validação de entradas com retorno `400 Bad Request` (ex: divisão por zero ou dados ausentes/inválidos).
- **Hospedagem de Arquivos Estáticos**: Configurado via `UseDefaultFiles()` e `UseStaticFiles()` servindo a interface na raiz (`/`).

### 🎨 Front-end Moderno (Dark Mode)
- **Layout Responsivo com Glassmorphism**: Visual escuro com gradientes sutis, cantos arredondados e suporte para telas grandes e celulares (empilhamento de colunas em telas menores).
- **Dois Painéis Lado a Lado**:
  - **Calculadora Principal**: Visor com expressão e valor atual, botões numéricos (`0-9`), ponto decimal (`.`), operadores (`+`, `-`, `*`, `/`, `%`), inverter sinal (`±`), limpar (`C`), apagar último dígito (`⌫`) e calcular (`=`).
  - **Painel Lateral de Histórico**: Registra cada cálculo no formato `expressão = resultado` com timestamp.
- **Histórico Persistente**: Salvo automaticamente no `localStorage` do navegador, mantendo os cálculos mesmo após recarregar a página.
  - Permite clicar em qualquer cálculo do histórico para reutilizar o resultado no visor.
  - Botão dedicado para limpar o histórico.
- **Suporte a Teclado Físico (`keydown`)**:
  - Teclas numéricas `0-9` e Numpad.
  - Operadores `+`, `-`, `*`, `/`, `%`.
  - Ponto ou vírgula (`.` ou `,`) como separador decimal.
  - `Enter` ou `=` para calcular.
  - `Backspace` para apagar dígito por dígito.
  - `Escape` ou tecla `c` para limpar (`C`).
  - **Feedback visual animado** no botão correspondente na tela ao pressionar as teclas físicas.

---

## 🚀 Como Executar o Projeto

### Pré-requisitos
- [.NET SDK 8.0, 9.0 ou 10.0+](https://dotnet.microsoft.com/download) instalado.

### Passo a Passo

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/pedroj2611/Aprendendo.git
   cd Aprendendo
   ```

2. **Restaure as dependências e compile:**
   ```bash
   dotnet build
   ```

3. **Execute o projeto:**
   ```bash
   dotnet run --launch-profile http
   ```

4. **Acesse no seu navegador:**
   - Acesse: [http://localhost:5105](http://localhost:5105) (ou a URL informada no terminal).

---

## 📡 Documentação da API

### `POST /api/calcular`
Executa o cálculo solicitado entre dois números.

#### Requisição
```http
POST /api/calcular
Content-Type: application/json

{
  "numero1": 15,
  "numero2": 5,
  "operador": "+"
}
```

#### Resposta de Sucesso (`200 OK`)
```json
{
  "resultado": 20,
  "expressao": "15 + 5",
  "mensagem": "Cálculo realizado com sucesso."
}
```

#### Resposta de Erro (`400 Bad Request`)
```json
{
  "erro": "Divisão por zero não é permitida."
}
```

---

## 📂 Estrutura de Diretórios
```
Aprendendo/
├── Properties/
│   └── launchSettings.json     # Configurações de inicialização e portas HTTP/HTTPS
├── wwwroot/                    # Arquivos estáticos servidos pelo ASP.NET Core
│   ├── index.html              # Estrutura HTML da calculadora e do painel de histórico
│   ├── style.css               # Estilos Dark Mode, responsividade e animações
│   └── script.js               # Lógica de cálculo, teclado físico e persistência localStorage
├── Aprendendo.csproj           # Arquivo de projeto .NET C#
├── Program.cs                  # Ponto de entrada, Minimal API e rotas estáticas
├── .gitignore                  # Arquivos ignorados pelo Git
└── README.md                   # Documentação do projeto
```

---

## 📄 Licença
Distribuído sob a licença MIT. Sinta-se livre para utilizar, modificar e contribuir!
