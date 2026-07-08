
export abstract class BaseModel {
  private readonly _id: number;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  protected constructor(id: number, createdAt: Date = new Date(), updatedAt: Date = new Date()) {
    this._id = id;
    this._createdAt = createdAt;
    this._updatedAt = updatedAt;
  }

  public get id(): number {
    return this._id;
  }

  public get createdAt(): Date {
    return this._createdAt;
  }

  public get updatedAt(): Date {
    return this._updatedAt;
  }
  protected touch(): void {
    this._updatedAt = new Date();
  }

  public abstract toJSON(): Record<string, unknown>;
}
