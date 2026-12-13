export interface CarouselSlide {
  src: string
  caption: string
}

export interface CarouselModalProps {
  title: string
  slides: readonly CarouselSlide[]
  onClose: () => void
  labels: { close: string; previous: string; next: string }
}
