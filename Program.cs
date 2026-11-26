using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull;
});

var app = builder.Build();

// Habilita servir arquivos estáticos de wwwroot (index.html, style.css, script.js)
app.UseDefaultFiles();
app.UseStaticFiles();

// Endpoint POST /api/calcular
app.MapPost("/api/calcular", (CalculoRequest request) =>
{
    if (request == null)
    {
        return Results.BadRequest(new { erro = "Corpo da requisição não pode ser vazio." });
    }

    if (!request.Numero1.HasValue || !request.Numero2.HasValue)
    {
        return Results.BadRequest(new { erro = "Os números 1 e 2 são obrigatórios e devem ser válidos." });
    }

    if (string.IsNullOrWhiteSpace(request.Operador))
    {
        return Results.BadRequest(new { erro = "O operador matemático é obrigatório." });
    }

    double num1 = request.Numero1.Value;
    double num2 = request.Numero2.Value;
    string op = request.Operador.Trim();

    // Normaliza símbolos comuns para operadores padrão
    if (op == "x" || op == "X" || op == "×") op = "*";
    if (op == "÷") op = "/";

    if ((op == "/" || op == "%") && num2 == 0)
    {
        return Results.BadRequest(new { erro = "Divisão por zero não é permitida." });
    }

    double resultado;
    switch (op)
    {
        case "+":
            resultado = num1 + num2;
            break;
        case "-":
            resultado = num1 - num2;
            break;
        case "*":
            resultado = num1 * num2;
            break;
        case "/":
            resultado = num1 / num2;
            break;
        case "%":
            resultado = num1 % num2;
            break;
        default:
            return Results.BadRequest(new { erro = $"Operador '{request.Operador}' inválido. Operadores aceitos: +, -, *, /, %" });
    }

    if (double.IsInfinity(resultado) || double.IsNaN(resultado))
    {
        return Results.BadRequest(new { erro = "O resultado excede os limites de cálculo permitidos." });
    }

    // Corrige resíduos de precisão de ponto flutuante mantendo até 10 casas decimais
    resultado = Math.Round(resultado, 10);

    return Results.Ok(new CalculoResponse(
        Resultado: resultado,
        Expressao: $"{num1} {op} {num2}",
        Mensagem: "Cálculo realizado com sucesso."
    ));
});

app.Run();

public record CalculoRequest(
    [property: JsonPropertyName("numero1")] double? Numero1,
    [property: JsonPropertyName("numero2")] double? Numero2,
    [property: JsonPropertyName("operador")] string? Operador
);

public record CalculoResponse(
    [property: JsonPropertyName("resultado")] double Resultado,
    [property: JsonPropertyName("expressao")] string Expressao,
    [property: JsonPropertyName("mensagem")] string Mensagem
);
