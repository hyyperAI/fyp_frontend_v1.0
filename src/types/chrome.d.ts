export {};

declare global {
    interface Window {
        chrome?: {
            runtime?: {
                sendMessage(
                    extensionId: string,
                    message: unknown,
                    callback?: (response?: unknown) => void
                ): void;
                lastError?: {
                    message: string;
                };
                id?: string;
            };
        };
    }
}

interface ChromeRuntime {
    sendMessage(
        extensionId: string,
        message: unknown,
        callback?: (response?: unknown) => void
    ): void;
    lastError?: {
        message: string;
    };
    id?: string;
}

declare const chrome: {
    runtime?: ChromeRuntime;
} | undefined;
