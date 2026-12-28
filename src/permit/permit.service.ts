// src/permit/permit.service.ts
import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePermitDTO } from './dto/permit-dto';
import { ParsePermitDTO } from './dto/permit-dto';

import 'dotenv/config';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';

@Injectable()
export class PermitService {
  constructor(private prismaService: PrismaService) {}

  async parseText(data: ParsePermitDTO) {
    let res: Response;
    try {
      res = await fetch(
        process.env.PYTHON_SERVER_URL ?? 'http://localhost:8000/parse',
        {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(data),
        },
      );
    } catch {
      throw new BadGatewayException('Python server unreachable.');
    }

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      if (res.status === 422) {
        throw new BadRequestException(body?.detail ?? 'Bad request.');
      }
      throw new BadGatewayException(body?.detail ?? 'Parser failed.');
    }

    return res.json();
  }

  async addPermitandActivities({ activities, ...permitData }: CreatePermitDTO) {
    //spread operator?
    try {
      return await this.prismaService.$transaction(async (tx) => {
        const permit = await tx.permit.create({ data: permitData });

        await tx.activity.createMany({
          data: activities.map((activity) => ({
            ...activity,
            permitId: permit.id,
          })),
        });

        return permit;
      });
    } catch (e) {
      if (e instanceof PrismaClientKnownRequestError && e.code == 'P2002') {
        throw new ConflictException('Permit already exists!');
      }
      throw e;
    }
  }

  async findPermitById(id: number) {
    const permit = await this.prismaService.permit.findUnique({
      where: { id: id },
      //   include: { activities: { orderBy: { activityDateTime: 'asc' } } },
    });
    if (!permit) {
      throw new NotFoundException('Permit not found!');
    }
    return permit;
  }

  async search(applicationNumber: string) {
    if (!applicationNumber?.trim()) {
      return [];
    }

    return this.prismaService.permit.findMany({
      where: {
        OR: [
          {
            applicationNum: {
              endsWith: applicationNumber,
              mode: 'insensitive',
            },
          },
          {
            applicationNum: {
              contains: applicationNumber,
              mode: 'insensitive',
            },
          },
        ],
      },
      take: 5,
    });
  }

  async findPermitByPermitNo(permitNo: string) {
    const permit = await this.prismaService.permit.findUnique({
      where: { permitNo: permitNo },
    });
    if (!permit) {
      throw new NotFoundException('Permit not found!');
    }
    return permit;
  }

  async deletePermit(id: number) {
    const permit = await this.prismaService.permit.findUnique({
      where: { id: id },
    });
    if (!permit) {
      throw new NotFoundException('Permit not found!');
    }

    await this.prismaService.permit.delete({
      where: { id: id },
    });
  }

  async getTotalNumPermits() {
    const upcoming = { status: 'N', activityDateTime: { gte: new Date() } };

    const permits = await this.prismaService.permit.findMany({
      where: { activities: { some: upcoming } },
    });
    return permits.length;
  }

  async getPendingPermits() {
    // permits that alrdy have all activities expired will not be displayed

    // const today = new Date(new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10) + 'T00:00:00+08:00')
    const upcoming = { status: 'N', activityDateTime: { gte: new Date() } };

    const permits = await this.prismaService.permit.findMany({
      where: { activities: { some: upcoming } }, //permits where 1. some activities not taken yet 2. those activities arent expired
      select: {
        id: true,
        permitNo: true,
        applicationNum: true,
        altitudeFt: true,
        coordinates: true,
        class: true,
        _count: { select: { activities: { where: { status: 'N' } } } }, // still get total count
        activities: {
          where: upcoming, //as mentioned
          orderBy: { activityDateTime: 'asc' },
          select: { activityDateTime: true },
          take: 1,
        },
      },
    });

    return permits
      .sort(
        (a, b) =>
          a.activities[0].activityDateTime.getTime() -
            b.activities[0].activityDateTime.getTime() || a.id - b.id,
      )
      .slice(0, 5);
  }

  async deleteAllPermits() {
    return this.prismaService.permit.deleteMany();
  }

  async getMonthSummary() {
    const now = new Date();

    const currentMonth = now.getUTCMonth() + 1;
    const currentYear = now.getUTCFullYear();

    const nextMonth = currentMonth == 12 ? 1 : now.getUTCMonth() + 2;
    const nextYear = currentMonth == 12 ? currentYear + 1 : currentYear;

    const data = {
      current: await this.getData(currentYear, currentMonth),
      next: await this.getData(nextYear, nextMonth),
    };

    return data;
  }

  async getData(Y: number, M: number) {
    const MONTH_NAMES = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];

    const currentData = await this.prismaService.$queryRaw`
       SELECT count(*)::int                             AS total,
           count(*) FILTER (WHERE status = 'Y')::int AS completed,
           count(*) FILTER (WHERE status = 'N')::int AS pending,
           count(DISTINCT "permitId")::int           AS permits,
            count(*) FILTER (WHERE status = 'N' AND "activityDateTime" < now())::int AS expired,
            count(DISTINCT mref)::int  AS notams,
            count(*) FILTER ( WHERE status = 'N' AND "activityDateTime" >  now() AND "activityDateTime" <= now() + interval '72 hours')::int AS "dueSoon"
        FROM "Activity"
        WHERE EXTRACT(YEAR  FROM "activityDateTime") = ${Y}
          AND EXTRACT(MONTH FROM "activityDateTime") = ${M};`;

    return { month: MONTH_NAMES[M - 1], year: Y, data: currentData };
  }

  async getAllPermits(page: number) {
    const displayPerPage = 5;
    const data = await this.prismaService.permit.findMany({
      skip: page * displayPerPage - displayPerPage,
      take: displayPerPage,
      orderBy: { id: 'desc' }, // newest first
      select: {
        id: true,
        permitNo: true,
        applicationNum: true,
        altitudeFt: true,
        coordinates: true,
        class: true,
        _count: { select: { activities: { where: { status: 'N' } } } }, // activities left

        activities: {
          // next activity
          where: { status: 'N', activityDateTime: { gte: new Date() } },
          orderBy: { activityDateTime: 'asc' },
          select: { activityDateTime: true },
          take: 1,
        },
      },
    });

    const total = await this.prismaService.permit.count();
    return {
      data,
      total,
      total_pages: Math.ceil(total / displayPerPage),
      displayPerPage,
    };
  }
}
