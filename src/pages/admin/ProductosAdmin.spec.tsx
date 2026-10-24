import { ProductosAdmin } from './ProductosAdmin'
import { fireEvent, renderConApp, screen, SESION_ADMIN, SESION_VENDEDOR, within } from '../../test/utils'

describe('ProductosAdmin (mantenedor)', () => {
  beforeEach(() => localStorage.clear())

  it('lista los productos con su estado de stock', () => {
    renderConApp(<ProductosAdmin />, { sesion: SESION_ADMIN })
    expect(screen.getByText('12 productos')).toBeTruthy()
    expect(within(screen.getByText('EMB012').closest('tr')!).getByText('Agotado')).toBeTruthy()
    expect(within(screen.getByText('EMB011').closest('tr')!).getByText('Critico')).toBeTruthy()
    expect(within(screen.getByText('SE001').closest('tr')!).getByText('Normal')).toBeTruthy()
  })

  it('el administrador ve Editar, Eliminar y Nuevo producto', () => {
    renderConApp(<ProductosAdmin />, { sesion: SESION_ADMIN })
    expect(screen.getAllByRole('link', { name: 'Editar' }).length).toBe(12)
    expect(screen.getByRole('link', { name: 'Nuevo producto' })).toBeTruthy()
  })

  it('el vendedor solo ve "Ver detalle"', () => {
    renderConApp(<ProductosAdmin />, { sesion: SESION_VENDEDOR })
    expect(screen.getAllByRole('link', { name: 'Ver detalle' }).length).toBe(12)
    expect(screen.queryByRole('button', { name: 'Eliminar' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'Nuevo producto' })).toBeNull()
  })

  it('eliminar pide confirmacion: cancelar no borra', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    renderConApp(<ProductosAdmin />, { sesion: SESION_ADMIN })
    fireEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[0])
    expect(screen.getByText('12 productos')).toBeTruthy()
  })

  it('eliminar confirmado quita el producto de la tabla y de localStorage', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    renderConApp(<ProductosAdmin />, { sesion: SESION_ADMIN })
    fireEvent.click(within(screen.getByText('SE001').closest('tr')!).getByRole('button', { name: 'Eliminar' }))
    expect(screen.getByText('11 productos')).toBeTruthy()
    expect(screen.queryByText('SE001')).toBeNull()
    expect(JSON.parse(localStorage.getItem('ed_productos')!).length).toBe(11)
  })
})
