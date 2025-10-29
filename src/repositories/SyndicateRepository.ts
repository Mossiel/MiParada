import { Syndicate } from '../types/entities';
import { SyndicateModel, SyndicateDocument } from '../models/Syndicate';
import { BaseRepository } from './base/BaseRepository';
import { Repository, PaginationOptions, PaginatedResult } from './interfaces/Repository';

export interface ISyndicateRepository extends Repository<Syndicate> {
  findByName(name: string): Promise<Syndicate[]>;
  findWithPagination(filters: any, options: PaginationOptions): Promise<PaginatedResult<Syndicate>>;
}

export class SyndicateRepository extends BaseRepository<Syndicate, SyndicateDocument> implements ISyndicateRepository {
  constructor() {
    super(SyndicateModel);
  }

  async findByName(name: string): Promise<Syndicate[]> {
    try {
      const documents = await this.model.find({
        name: { $regex: name, $options: 'i' },
        isActive: true
      }).lean();
      return documents.map(doc => this.transformDocument(doc));
    } catch (error) {
      throw error;
    }
  }
}