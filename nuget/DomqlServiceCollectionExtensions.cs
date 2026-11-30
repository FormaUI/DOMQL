namespace Domql;

using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Logging;
using Microsoft.JSInterop;

/// <summary>Registers DOMQL's connection.</summary>
public static class DomqlServiceCollectionExtensions
{
    /// <summary>Registers one <see cref="DomqlConnection"/> for each scope, through the scope's JavaScript runtime, as each browser runtime has one.</summary>
    public static IServiceCollection AddDomql(this IServiceCollection services, Action<DomqlConnectionOptions>? configure = null)
    {
        ArgumentNullException.ThrowIfNull(services);

        var options = new DomqlConnectionOptions();

        configure?.Invoke(options);
        services.TryAddScoped(provider => new DomqlConnection(provider.GetRequiredService<IJSRuntime>(), options, provider.GetService<ILogger<DomqlConnection>>()));

        return services;
    }
}
