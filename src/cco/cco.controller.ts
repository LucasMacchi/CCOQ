import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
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
