import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Servicio } from '../servicios/entities/servicio.entity';
import { CcoService } from './cco.service';
import { CentroCosto } from './entities/centro-costo.entity';

describe('CcoService', () => {
  let service: CcoService;

  const mockQb = {
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    leftJoin: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    addOrderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn(),
    getMany: jest.fn(),
    getRawMany: jest.fn(),
  };

  const mockRepo = {
    createQueryBuilder: jest.fn(() => mockQb),
    findOne: jest.fn(),
    create: jest.fn((data) => data),
    save: jest.fn(),
  };

  const mockServicioRepo = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CcoService,
        {
          provide: getRepositoryToken(CentroCosto),
          useValue: mockRepo,
        },
        {
          provide: getRepositoryToken(Servicio),
          useValue: mockServicioRepo,
        },
      ],
    }).compile();

    service = module.get<CcoService>(CcoService);
  });

  it('returns paginated CCO items mapped with servicio, habilitado and nullable fields', async () => {
    mockQb.getManyAndCount.mockResolvedValueOnce([
      [
        {
          cco_id: 10,
          codigo: '10001',
          des: 'ESC NORMAL',
          completo: 'ESCUELA NORMAL PAULA DE SARMIENTO',
          servicio_id: 3,
          servicio: { servicio_id: 3, nombre: 'LIMPIEZA' },
          cliente: 'MINISTERIO DE EDUCACION',
          localidad: 'San Juan',
          provincia: 'San Juan',
          empresa_id: 1,
          habilitado: true,
          empresa: { empresa_id: 1, nombre: 'SOLUCIONES Y SERVICIOS' },
        },
      ],
      1,
    ]);

    const result = await service.findAll({
      search: 'NORMAL',
      empresa_id: 1,
      page: 1,
      limit: 25,
      sortBy: 'codigo',
      sortOrder: 'ASC',
    });

    expect(mockRepo.createQueryBuilder).toHaveBeenCalledWith('cco');
    expect(mockQb.leftJoinAndSelect).toHaveBeenCalledWith(
      'cco.empresa',
      'empresa',
    );
    expect(mockQb.leftJoinAndSelect).toHaveBeenCalledWith(
      'cco.servicio',
      'servicio',
    );
    expect(mockQb.andWhere).toHaveBeenCalledTimes(2);
    expect(result).toEqual({
      items: [
        {
          cco_id: 10,
          codigo: '10001',
          des: 'ESC NORMAL',
          completo: 'ESCUELA NORMAL PAULA DE SARMIENTO',
          servicio_id: 3,
          servicio_nombre: 'LIMPIEZA',
          cliente: 'MINISTERIO DE EDUCACION',
          localidad: 'San Juan',
          provincia: 'San Juan',
          empresa_id: 1,
          empresa_nombre: 'SOLUCIONES Y SERVICIOS',
          habilitado: true,
        },
      ],
      total: 1,
      page: 1,
      limit: 25,
      totalPages: 1,
    });
  });

  it('filters out disabled CCOs when mostrarDeshabilitados is false and allows sorting by habilitado', async () => {
    mockQb.getManyAndCount.mockResolvedValueOnce([[], 0]);

    await service.findAll({
      mostrarDeshabilitados: false,
      sortBy: 'habilitado',
      sortOrder: 'DESC',
    });

    expect(mockQb.andWhere).toHaveBeenCalledWith(
      'cco.habilitado = :habilitado',
      { habilitado: true },
    );
    expect(mockQb.orderBy).toHaveBeenCalledWith('cco.habilitado', 'DESC');
  });

  it('filters distinct clientes by search, servicio_id, empresa_id and mostrarDeshabilitados', async () => {
    mockQb.getRawMany.mockResolvedValueOnce([{ cliente: 'CLIENTE A' }]);

    const clientes = await service.findDistinctClientes({
      search: 'NORMAL',
      servicio_id: 3,
      empresa_id: 2,
      mostrarDeshabilitados: false,
    });

    expect(mockQb.leftJoin).toHaveBeenCalledWith('cco.empresa', 'empresa');
    expect(mockQb.leftJoin).toHaveBeenCalledWith('cco.servicio', 'servicio');
    expect(mockQb.andWhere).toHaveBeenCalledWith(
      'cco.servicio_id = :servicioId',
      { servicioId: 3 },
    );
    expect(mockQb.andWhere).toHaveBeenCalledWith(
      'cco.empresa_id = :empresaId',
      { empresaId: 2 },
    );
    expect(mockQb.andWhere).toHaveBeenCalledWith(
      'cco.habilitado = :habilitado',
      { habilitado: true },
    );
    expect(clientes).toEqual(['CLIENTE A']);
  });

  it('filters and sorts by servicio_id and servicio.nombre', async () => {
    mockQb.getManyAndCount.mockResolvedValueOnce([[], 0]);
    await service.findAll({
      servicio_id: 4,
      sortBy: 'servicio',
      sortOrder: 'ASC',
    });

    expect(mockQb.andWhere).toHaveBeenCalledWith(
      'cco.servicio_id = :servicioId',
      { servicioId: 4 },
    );
    expect(mockQb.orderBy).toHaveBeenCalledWith('servicio.nombre', 'ASC');
  });

  it('exports filtered CCO items as CSV without pagination', async () => {
    mockQb.getMany.mockResolvedValueOnce([
      {
        cco_id: 10,
        codigo: '10001',
        des: 'ESC; NORMAL',
        completo: 'Escuela "Normal"',
        servicio_id: 3,
        servicio: { servicio_id: 3, nombre: 'Limpieza' },
        cliente: 'Ministerio',
        localidad: 'Corrientes',
        provincia: 'Corrientes',
        empresa_id: 2,
        empresa: { empresa_id: 2, nombre: 'SAMABE SA' },
        habilitado: true,
      },
    ]);

    const csv = await service.exportCsv({
      empresa_id: 2,
      sortBy: 'codigo',
      sortOrder: 'ASC',
    });

    expect(mockQb.skip).not.toHaveBeenCalled();
    expect(mockQb.take).not.toHaveBeenCalled();
    expect(mockQb.andWhere).toHaveBeenCalledWith(
      'cco.empresa_id = :empresaId',
      { empresaId: 2 },
    );
    expect(csv.startsWith('\uFEFFID;Codigo;CCO Bejerman;')).toBe(true);
    expect(csv).toContain(
      '10;10001;"ESC; NORMAL";"Escuela ""Normal""";Limpieza;Ministerio;Corrientes;Corrientes;SAMABE SA;Si',
    );
  });

  it('updates completo, servicio_id, localidad and provincia in updateDetails', async () => {
    const existing = {
      cco_id: 7,
      codigo: '10001',
      des: 'ESC NORMAL',
      completo: null,
      servicio_id: null,
      cliente: 'MINISTERIO DE EDUCACION',
      localidad: null,
      provincia: null,
      empresa_id: 1,
      habilitado: true,
    };

    mockServicioRepo.findOne.mockResolvedValueOnce({
      servicio_id: 5,
      nombre: 'Limpieza Integral',
    });
    mockRepo.findOne
      .mockResolvedValueOnce({ ...existing })
      .mockResolvedValueOnce({
        ...existing,
        completo: 'Escuela Normal Completa',
        servicio_id: 5,
        servicio: { servicio_id: 5, nombre: 'Limpieza Integral' },
        localidad: 'Corrientes',
        provincia: 'Corrientes',
        empresa: { empresa_id: 1, nombre: 'SOLUCIONES Y SERVICIOS' },
      });
    mockRepo.save.mockImplementationOnce(async (e) => e);

    const updated = await service.updateDetails(7, {
      completo: 'Escuela Normal Completa',
      servicio_id: 5,
      localidad: 'Corrientes',
      provincia: 'Corrientes',
    });

    expect(mockRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({
        cco_id: 7,
        codigo: '10001',
        des: 'ESC NORMAL',
        completo: 'Escuela Normal Completa',
        servicio_id: 5,
        localidad: 'Corrientes',
        provincia: 'Corrientes',
      }),
    );
    expect(updated.completo).toBe('Escuela Normal Completa');
    expect(updated.servicio_id).toBe(5);
    expect(updated.servicio_nombre).toBe('Limpieza Integral');
    expect(updated.provincia).toBe('Corrientes');
  });

  it('throws NotFoundException when servicio_id does not exist in updateDetails', async () => {
    mockRepo.findOne.mockResolvedValueOnce({
      cco_id: 7,
      habilitado: true,
    });
    mockServicioRepo.findOne.mockResolvedValueOnce(null);

    await expect(
      service.updateDetails(7, { servicio_id: 999 }),
    ).rejects.toThrow(NotFoundException);
    expect(mockRepo.save).not.toHaveBeenCalled();
  });

  it('throws ForbiddenException when trying to update a disabled CCO', async () => {
    mockRepo.findOne.mockResolvedValueOnce({
      cco_id: 8,
      codigo: '10002',
      des: 'CCO INACTIVO',
      habilitado: false,
    });

    await expect(
      service.updateDetails(8, { completo: 'Intento de edicion' }),
    ).rejects.toThrow(ForbiddenException);
    expect(mockRepo.save).not.toHaveBeenCalled();
  });

  it('throws NotFoundException when findOne or updateDetails does not find a CCO', async () => {
    mockRepo.findOne.mockResolvedValueOnce(null);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);

    mockRepo.findOne.mockResolvedValueOnce(null);
    await expect(
      service.updateDetails(999, { completo: 'Test' }),
    ).rejects.toThrow(NotFoundException);
  });
});
