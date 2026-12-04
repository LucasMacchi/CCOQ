import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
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
    getRawMany: jest.fn(),
  };

  const mockRepo = {
    createQueryBuilder: jest.fn(() => mockQb),
    findOne: jest.fn(),
    create: jest.fn((data) => data),
    save: jest.fn(),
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
      ],
    }).compile();

    service = module.get<CcoService>(CcoService);
  });

  it('returns paginated CCO items mapped with habilitado and nullable fields', async () => {
    mockQb.getManyAndCount.mockResolvedValueOnce([
      [
        {
          cco_id: 10,
          codigo: '10001',
          des: 'ESC NORMAL',
          completo: 'ESCUELA NORMAL PAULA DE SARMIENTO',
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
    expect(mockQb.andWhere).toHaveBeenCalledTimes(2);
    expect(result).toEqual({
      items: [
        {
          cco_id: 10,
          codigo: '10001',
          des: 'ESC NORMAL',
          completo: 'ESCUELA NORMAL PAULA DE SARMIENTO',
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

  it('filters distinct clientes by search, empresa_id and mostrarDeshabilitados', async () => {
    mockQb.getRawMany.mockResolvedValueOnce([{ cliente: 'CLIENTE A' }]);

    const clientes = await service.findDistinctClientes({
      search: 'NORMAL',
      empresa_id: 2,
      mostrarDeshabilitados: false,
    });

    expect(mockQb.leftJoin).toHaveBeenCalledWith('cco.empresa', 'empresa');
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

  it('updates only completo, localidad and provincia in updateDetails', async () => {
    const existing = {
      cco_id: 7,
      codigo: '10001',
      des: 'ESC NORMAL',
      completo: null,
      cliente: 'MINISTERIO DE EDUCACION',
      localidad: null,
      provincia: null,
      empresa_id: 1,
      habilitado: true,
    };

    mockRepo.findOne
      .mockResolvedValueOnce({ ...existing })
      .mockResolvedValueOnce({
        ...existing,
        completo: 'Escuela Normal Completa',
        localidad: 'Corrientes',
        provincia: 'Corrientes',
        empresa: { empresa_id: 1, nombre: 'SOLUCIONES Y SERVICIOS' },
      });
    mockRepo.save.mockImplementationOnce(async (e) => e);

    const updated = await service.updateDetails(7, {
      completo: 'Escuela Normal Completa',
      localidad: 'Corrientes',
      provincia: 'Corrientes',
    });

    expect(mockRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({
        cco_id: 7,
        codigo: '10001',
        des: 'ESC NORMAL',
        completo: 'Escuela Normal Completa',
        localidad: 'Corrientes',
        provincia: 'Corrientes',
      }),
    );
    expect(updated.completo).toBe('Escuela Normal Completa');
    expect(updated.provincia).toBe('Corrientes');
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
