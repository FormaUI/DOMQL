namespace Domql;

using Microsoft.Extensions.Logging;

/// <summary>What a connection reports to its logger: the failures that reach no caller of their own.</summary>
internal static partial class DomqlLog
{
    [LoggerMessage(Level = LogLevel.Error, Message = "The handler of DOMQL's operation {Handle} failed, or the operation reported a failure no handler heard.")]
    public static partial void HandlerFailed(ILogger logger, long handle, Exception error);

    [LoggerMessage(Level = LogLevel.Error, Message = "A batch of DOMQL's deliveries could not be read, so every watch delivers its snapshot whole.")]
    public static partial void BatchUnread(ILogger logger, Exception error);
}
