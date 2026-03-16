export type RuntimeBindings = {
  DATABASE_URL?: string;
  DIRECT_URL?: string;
  JWT_SECRET?: string;
  FRONTEND_URL?: string;
  NODE_ENV?: string;
  ENVIRONMENT?: string;
};

let bindings: RuntimeBindings = {};

export const setRuntimeBindings = (nextBindings: RuntimeBindings) => {
  bindings = nextBindings;
};

export const getRuntimeBindings = () => bindings;