using System.ClientModel;
using MassTransit;
using Microsoft.Extensions.AI;
using NutriAtapt.Storage;
using OpenAI;

DotNetEnv.Env.Load();

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddS3Storage(builder.Configuration);

var openAiClient = new OpenAIClient(
    new ApiKeyCredential(builder.Configuration["AI:ApiKey"]!),
    new OpenAIClientOptions
    {
        Endpoint = new Uri(builder.Configuration["AI:Endpoint"]!)
    });

builder.Services.AddKeyedChatClient("text-fast",
    openAiClient.GetChatClient(builder.Configuration["AI:FastModel"]!).AsIChatClient());

builder.Services.AddKeyedChatClient("text-smart",
    openAiClient.GetChatClient(builder.Configuration["AI:SmartModel"]!).AsIChatClient());

builder.Services.AddKeyedChatClient("vision",
    openAiClient.GetChatClient(builder.Configuration["AI:VisionModel"]!).AsIChatClient());

builder.Services.AddSingleton(
    openAiClient.GetAudioClient(builder.Configuration["AI:AudioModel"] ?? "openai/whisper-1"));

builder.Services.AddHttpClient();

builder.Services.AddMassTransit(x =>
{
    x.AddConsumers(typeof(Program).Assembly);

    x.UsingRabbitMq((context, cfg) =>
    {
        cfg.Host(Environment.GetEnvironmentVariable("RABBITMQ_HOST")!, "/", h =>
        {
            h.Username(Environment.GetEnvironmentVariable("RABBITMQ_USER")!);
            h.Password(Environment.GetEnvironmentVariable("RABBITMQ_PASSWORD")!);
        });

        cfg.ConfigureEndpoints(context);
    });
});

builder.Services.AddHealthChecks();

var app = builder.Build();

app.MapHealthChecks("/health");

app.Run();