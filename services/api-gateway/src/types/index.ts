export type JwtPayload = {
  sub: string;
  email: string;
};

export type GatewayVariables = {
  user: JwtPayload;
};
