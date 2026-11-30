/**
 * domql.dotnet — the connection a .NET application's DOMQL connection opens in the browser: DOMQL's own, in the bundle beside it, delivering to the receiver .NET gives it
 */

import { domql } from './domql.js';

/**
 * The most a batch of deliveries crosses as data, in UTF-8 bytes, measured as a server's transport writes it: the arguments' JSON, escaped once more as its message carries them as text. Beyond it, the batch
 * crosses as a stream of its JSON's UTF-8 bytes.
 */
const TEXT_BUDGET = 16 * 1024;

const encoder = new TextEncoder();

/**
 * Opens a connection whose deliveries reach the receiver's `ReceiveAsync`, each batch as `{ deliveries }`, or as `{ stream }` beyond the budget, answering what the receiver answers; and answers the object .NET
 * carries its requests through.
 * @param {{ invokeMethodAsync: (name: string, ...args: unknown[]) => Promise<unknown> }} receiver
 * @param {{ textBudget?: number }} [options]
 */
export function connect(receiver, { textBudget = TEXT_BUDGET } = {}) {
    const connection = domql.connect(deliveries => {
        const json = JSON.stringify(deliveries);
        const transfer = encoder.encode(JSON.stringify(json)).length <= textBudget ? { deliveries } : { stream: globalThis.DotNet.createJSStreamReference(encoder.encode(json)) };

        return receiver.invokeMethodAsync('ReceiveAsync', transfer);
    });

    return {
        requestAsync: requests => connection.requestAsync(requests),
        close: () => connection.close(),
    };
}
