import { Icon } from '@components/icons'
import type { Business } from '@types'
import { phoneNumbers, siteLabel, telLink, whatsappLink } from './links'

interface Props {
  business: Business
}

const linkClass = 'inline-flex items-center gap-1.5 py-0.5 hover:underline'

export const Contact = ({ business: { phone, email } }: Props) => {
  if (!phone && !email) return <span className='text-muted'>No contact listed</span>

  return (
    <ul>
      {phone &&
        phoneNumbers(phone).map(number => {
          const whatsapp = whatsappLink(number)
          return (
            <li key={number} className='flex flex-wrap items-center gap-x-3'>
              <a href={telLink(number)} className={linkClass}>
                <Icon name='phone' className='size-3.5 text-muted' aria-hidden />
                {number}
              </a>
              {whatsapp && (
                <a href={whatsapp} target='_blank' rel='noreferrer' className={`${linkClass} text-accent`}>
                  <Icon name='chat' className='size-3.5' aria-hidden />
                  WhatsApp
                </a>
              )}
            </li>
          )
        })}
      {email && (
        <li>
          <a href={`mailto:${encodeURIComponent(email).replace('%40', '@')}`} className={linkClass}>
            <Icon name='mail' className='size-3.5 shrink-0 text-muted' aria-hidden />
            <span className='break-all'>{email}</span>
          </a>
        </li>
      )}
    </ul>
  )
}

export const Web = ({ business: { website, social } }: Props) => {
  if (!website && !social) return <span className='text-muted'>None listed</span>

  return (
    <ul>
      {[website, social].map(
        url =>
          url && (
            <li key={url}>
              <a href={url} target='_blank' rel='noreferrer' className={`${linkClass} text-accent`}>
                <Icon name='globe' className='size-3.5 shrink-0' aria-hidden />
                <span className='break-all line-clamp-1'>{siteLabel(url)}</span>
              </a>
            </li>
          )
      )}
    </ul>
  )
}

export const Place = ({ business: { address, mapUrl } }: Props) => (
  <a href={mapUrl} target='_blank' rel='noreferrer' className={`${linkClass} text-muted`}>
    <Icon name='map-pin' className='size-3.5 shrink-0' aria-hidden />
    {address ?? 'View on map'}
  </a>
)
