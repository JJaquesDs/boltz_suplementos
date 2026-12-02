export class ForbiddenActionException extends Error {

  public readonly field?: string;

  constructor(message: string, field?: string, options?: ErrorOptions) {
    super(message, options);

    this.name = "ForbiddenActionException";
    this.field = field;
    Object.setPrototypeOf(this, new.target.prototype);

  }

}