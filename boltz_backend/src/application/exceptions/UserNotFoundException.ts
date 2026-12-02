export class UserNotFoundException extends Error {
  public readonly field?: string;

  constructor(message: string, field?: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "UserNotFoundException";
    this.field = field;

    Object.setPrototypeOf(this, new.target.prototype);
  }
}
