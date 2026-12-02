import { forwardRef, useEffect, useImperativeHandle, useRef, useSyncExternalStore } from 'react'
import { gl, registerPlane, subscribe, getVersion } from '../gl/store.js'

export const useGLOn = () => {
  useSyncExternalStore(subscribe, getVersion)
  return gl.on
}

/**
 * Imagem que é desenhada no palco WebGL (com curva na rolagem, revelação e hover).
 * O <img> continua no DOM para layout, acessibilidade e como reserva sem WebGL;
 * ele só fica invisível depois que a textura carrega.
 *
 * @param posY      0 = alinhar pelo topo, 0.5 = centro (como object-position)
 * @param parallax  zoom + deslocamento leve com a rolagem
 * @param coverflow lê el.__cf (distância do centro) para girar como coverflow
 * @param hero      recebe a imagem "voando" de uma transição de página
 */
const GLImage = forwardRef(function GLImage(
  { src, alt = '', as: Tag = 'div', className = '', posY, parallax, coverflow, hero, noHover, eager, children, ...props },
  ref,
) {
  const el = useRef()
  useImperativeHandle(ref, () => el.current)
  const on = useGLOn()
  useEffect(() => {
    if (!on || !el.current) return
    return registerPlane(el.current, src, { posY, parallax, coverflow, hero, noHover })
  }, [on, src, posY, parallax, coverflow, hero, noHover])
  return (
    <Tag ref={el} className={`glimg ${className}`} {...props}>
      <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} draggable={false} style={posY === 0 ? { objectPosition: 'top' } : undefined} />
      {children}
    </Tag>
  )
})

export default GLImage
