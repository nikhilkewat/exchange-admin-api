import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTierDto, UpdateTierDto, TierDto } from '../dto/tier.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class TierService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new tier
   */
  async createTier(createTierDto: CreateTierDto): Promise<TierDto> {
    try {
      const tier = await this.prisma.tier.create({
        data: {
          name: createTierDto.name,
          daysvolume: createTierDto.daysvolume,
          maker_fees: createTierDto.makerFee !== undefined ? new Prisma.Decimal(createTierDto.makerFee.toString()) : undefined,
          taker_fees: createTierDto.takerFee !== undefined ? new Prisma.Decimal(createTierDto.takerFee.toString()) : undefined,
        },
      });

      return this.mapToDto(tier);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        throw new BadRequestException('Error creating tier');
      }
      throw error;
    }
  }

  /**
   * Get all tiers with pagination
   */
  async getAllTiers(page: number = 1, limit: number = 10, search?: string): Promise<{
    data: TierDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    // If limit is 0, return all tiers (no pagination)
    const shouldReturnAll = limit === 0;
    
    const skip = shouldReturnAll ? 0 : (page - 1) * limit;
    
    const where: Prisma.tierWhereInput = {
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    let tiers, total;
    
    if (shouldReturnAll) {
      // When limit is 0, fetch all tiers without pagination
      [tiers, total] = await Promise.all([
        this.prisma.tier.findMany({
          where,
          orderBy: {
            createdat: 'desc',
          },
        }),
        this.prisma.tier.count({ where }),
      ]);
    } else {
      // Normal pagination
      [tiers, total] = await Promise.all([
        this.prisma.tier.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: {
            createdat: 'desc',
          },
        }),
        this.prisma.tier.count({ where }),
      ]);
    }

    const data = tiers.map(tier => this.mapToDto(tier));

    return {
      data,
      total,
      page: shouldReturnAll ? 1 : page,
      limit: shouldReturnAll ? total : limit,
      totalPages: shouldReturnAll ? 1 : Math.ceil(total / limit),
    };
  }

  /**
   * Get a tier by ID
   */
  async getTierById(id: string): Promise<TierDto> {
    const tier = await this.prisma.tier.findUnique({
      where: { id },
    });

    if (!tier) {
      throw new NotFoundException(`Tier with ID ${id} not found`);
    }

    return this.mapToDto(tier);
  }

  /**
   * Update a tier
   */
  async updateTier(id: string, updateTierDto: UpdateTierDto): Promise<TierDto> {
    try {
      // Check if tier exists
      const existingTier = await this.prisma.tier.findUnique({
        where: { id },
      });

      if (!existingTier) {
        throw new NotFoundException(`Tier with ID ${id} not found`);
      }

      // Prepare update data
      const updateData: any = {};
      if (updateTierDto.name !== undefined) updateData.name = updateTierDto.name;
      if (updateTierDto.daysvolume !== undefined) updateData.daysvolume = updateTierDto.daysvolume;
      if (updateTierDto.makerFee !== undefined) updateData.maker_fees = new Prisma.Decimal(updateTierDto.makerFee.toString());
      if (updateTierDto.takerFee !== undefined) updateData.taker_fees = new Prisma.Decimal(updateTierDto.takerFee.toString());

      // Update the tier
      const updatedTier = await this.prisma.tier.update({
        where: { id },
        data: updateData,
      });

      return this.mapToDto(updatedTier);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new BadRequestException('Error updating tier');
        }
      }
      throw error;
    }
  }

  /**
   * Delete a tier
   */
  async deleteTier(id: string): Promise<void> {
    // Check if tier exists
    const existingTier = await this.prisma.tier.findUnique({
      where: { id },
    });

    if (!existingTier) {
      throw new NotFoundException(`Tier with ID ${id} not found`);
    }

    // Delete the tier
    await this.prisma.tier.delete({
      where: { id },
    });
  }

  /**
   * Map Prisma Tier model to TierDto
   */
  private mapToDto(tier: any): TierDto {
    return {
      id: tier.id,
      name: tier.name,
      daysvolume: tier.daysvolume,
      makerFee: tier.maker_fees ? parseFloat(tier.maker_fees.toString()) : undefined,
      takerFee: tier.taker_fees ? parseFloat(tier.taker_fees.toString()) : undefined,
      createdat: tier.createdat,
    };
  }
}