import type { FC } from 'react'
import { useSignal } from '@preact/signals-react'
import { useSignals } from '@preact/signals-react/runtime'
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa'
import { Modal } from '../Modal'
import type { CarouselModalProps } from './types'
import styles from './styles.module.scss'
import { setSignal } from '../../../local-state'

export const CarouselModal: FC<CarouselModalProps> = ({ title, slides, onClose, labels }) => {
  useSignals()
  const index = useSignal(0)
  const slide = slides[index.value]
  const move = (step: number): void => {
    setSignal(index, (index.value + step + slides.length) % slides.length)
  }

  return (
    <Modal isOpen title={title} onClose={onClose} closeLabel={labels.close} size='xl'>
      <div className={styles.carousel} aria-roledescription='carousel'>
        <button
          type='button'
          className={[styles.control, styles.previous].join(' ')}
          aria-label={labels.previous}
          onClick={() => move(-1)}
        >
          <FaChevronLeft aria-hidden='true' />
        </button>
        <figure className={styles.slide}>
          <img src={slide.src} alt={slide.caption} className={styles.image} />
          <figcaption>
            <strong>{slide.caption}</strong>
          </figcaption>
        </figure>
        <button
          type='button'
          className={[styles.control, styles.next].join(' ')}
          aria-label={labels.next}
          onClick={() => move(1)}
        >
          <FaChevronRight aria-hidden='true' />
        </button>
        <ol className={styles.indicators}>
          {slides.map((candidate, position) => (
            <li key={candidate.src}>
              <button
                type='button'
                className={position === index.value ? styles.current : styles.indicator}
                aria-label={candidate.caption}
                aria-current={position === index.value}
                onClick={() => setSignal(index, position)}
              />
            </li>
          ))}
        </ol>
      </div>
    </Modal>
  )
}
