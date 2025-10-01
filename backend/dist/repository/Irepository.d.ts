export interface IRepository<T, CreateInput = Omit<T, "id">> {
    findAll(): Promise<T[]>;
    findById(id: number): Promise<T | null>;
    create(data: CreateInput): Promise<T>;
    update(id: number, data: Partial<T>): Promise<T>;
    delete(id: number): Promise<void>;
}
//# sourceMappingURL=Irepository.d.ts.map