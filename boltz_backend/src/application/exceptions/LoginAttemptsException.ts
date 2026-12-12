export class LoginAttemptsException extends Error {

    public readonly tentarApos: number;

    constructor(tentarApos: number) {
        super('Muitas tentativas, tente novamente mais tarde');

        this.name = "LoginAttemptsException";
        this.tentarApos = tentarApos;
        Object.setPrototypeOf(this, new.target.prototype);
    }

}