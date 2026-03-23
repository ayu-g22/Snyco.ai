export const msalConfig = {
    auth: {
        clientId: import.meta.env.VITE_OUTLOOK_CLIENT_ID || "your_azure_client_id_here",
        authority: `https://login.microsoftonline.com/${import.meta.env.VITE_OUTLOOK_TENANT_ID || 'common'}`,
        redirectUri: import.meta.env.VITE_OUTLOOK_REDIRECT_URI || window.location.origin, // Try env first, fallback to origin
    },
    cache: {
        cacheLocation: "sessionStorage",
        storeAuthStateInCookie: false,
    },
};

export const loginRequest = {
    scopes: ["Mail.Read", "Mail.Send", "User.Read", "offline_access"],
};
