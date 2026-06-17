export const getSocketUrl = () => {
  const configured = import.meta.env.VITE_SOCKET_URL as string | undefined;
  if (configured) {
    return configured;
  }

  if (window.location.port === "5173" || window.location.port === "5174") {
    return "http://localhost:4000";
  }

  return window.location.origin;
};
