import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { EditAuthGuard } from '../auth/guards/edit-auth.guard';
import {
  ICcoListItem,
  CcoService,
  IPaginatedCcoResponse,
} from './cco.service';
import { QueryCcoDto } from './dto/query-cco.dto';
import { QueryClientesDto } from './dto/query-clientes.dto';
import { UpdateCcoDetailsDto } from './dto/update-cco-details.dto';

@Controller('cco')
export class CcoController {
  constructor(private readonly ccoService: CcoService) {}

  /** Lista centros de costo paginados aplicando filtros y ordenamiento. */
  @Get()
  findAll(@Query() query: QueryCcoDto): Promise<IPaginatedCcoResponse> {
    return this.ccoService.findAll(query);
  }

  /** Exporta a CSV todos los centros de costo que coinciden con los filtros activos. */
  @Get('export')
  async exportCsv(
    @Query() query: QueryCcoDto,
    @Res() res: Response,
  ): Promise<void> {
    const csv = await this.ccoService.exportCsv(query);
    const dateStamp = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="CCO-${dateStamp}.csv"`,
    );
    res.status(200).send(csv);
  }

  /** Obtiene la lista de nombres de clientes distintos filtrados por los parámetros activos. */
  @Get('clientes')
  findDistinctClientes(@Query() query: QueryClientesDto): Promise<string[]> {
    return this.ccoService.findDistinctClientes(query);
  }

  /** Obtiene el detalle de un centro de costo por su ID interno. */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<ICcoListItem> {
    return this.ccoService.findOne(id);
  }

  /** Actualiza los campos editables permitidos de un centro de costo existente (requiere autenticación). */
  @Patch(':id')
  @UseGuards(EditAuthGuard)
  updateDetails(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCcoDetailsDto,
  ): Promise<ICcoListItem> {
    return this.ccoService.updateDetails(id, dto);
  }
}
