import { useEffect, useState } from 'react'
import { ICON_MAP } from '../lib/icons'
import type { Service } from '../types'

interface ServiceIconProps {
  service: Service
  className?: string
  dataIcon?: 'start'
}

export function ServiceIcon({ service, className, dataIcon }: ServiceIconProps) {
  const [faviconFailed, setFaviconFailed] = useState(false)
  const Icon = ICON_MAP[service.icon]

  useEffect(() => {
    setFaviconFailed(false)
  }, [service.url])

  if (faviconFailed) {
    return <Icon className={className} data-icon={dataIcon} />
  }

  return (
    <img
      src={`/api/favicon?url=${encodeURIComponent(service.url)}`}
      alt=""
      className={`${className ?? ''} object-contain`}
      data-icon={dataIcon}
      onError={() => setFaviconFailed(true)}
    />
  )
}
