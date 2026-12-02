using System.ClientModel;
using MassTransit;
using Microsoft.Extensions.AI;
using NutriAtapt.Storage;
using OpenAI;

DotNetEnv.Env.Load();

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddS3Storage(builder.Configuration);

var openAiClient = new OpenAIClient(
    new ApiKeyCredential(Environment.GetEnvironmentVariable("AI:ApiKey")!),
    new OpenAIClientOptions
    {
        Endpoint = new Uri(Environment.GetEnvironmentVariable("AI:Endpoint")!)
    });

builder.Services.AddKeyedChatClient("text-fast",
    openAiClient.GetChatClient(Environment.GetEnvironmentVariable("AI:FastModel")!).AsIChatClient());

builder.Services.AddKeyedChatClient("text-smart",
    openAiClient.GetChatClient(Environment.GetEnvironmentVariable("AI:SmartModel")!).AsIChatClient());

builder.Services.AddKeyedChatClient("vision",
    openAiClient.GetChatClient(Environment.GetEnvironmentVariable("AI:VisionModel")!).AsIChatClient());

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