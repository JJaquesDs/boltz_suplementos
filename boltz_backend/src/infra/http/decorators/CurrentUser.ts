import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AuthenticatedActor } from '../../../domain/auth/AuthenticatedActor.js';

export const CurrentUser = createParamDecorator(
  (data: keyof AuthenticatedActor | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as AuthenticatedActor | undefined;

    if (!user) {
      return undefined;
    }

    return data ? user[data] : user;
  },
);
