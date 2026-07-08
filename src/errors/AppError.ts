
export abstract class AppError extends Error {
  public readonly statusCode: number;
  public readonly errorCode: string;
  public readonly isOperational: boolean;

  protected constructor(message: string, statusCode: number, errorCode: string) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = true;
    Object.setPrototypeOf(this, new.target.prototype);

    const errorCtor = Error as unknown as { captureStackTrace?: (target: object, ctor: unknown) => void };
    if (typeof errorCtor.captureStackTrace === "function") {
      errorCtor.captureStackTrace(this, this.constructor);
    }
  }

  public toJSON(): { name: string; message: string; errorCode: string } {
    return {
      name: this.name,
      message: this.message,
      errorCode: this.errorCode,
    };
  }
}
