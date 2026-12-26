export interface Category {
  id: string
  label: string
  /** OpenStreetMap tags, as [key, value] */
  tags: [string, string][]
  /** Lowercase words, without accents, that select this category when typed as a keyword */
  aliases: string[]
}

export const CATEGORIES: Category[] = [
  {
    id: 'hotels',
    label: 'Hotels',
    tags: [['tourism', 'hotel']],
    aliases: ['hotel', 'hotels', 'hoteles']
  },
  {
    id: 'health',
    label: 'Clinics & dentists',
    tags: [
      ['amenity', 'clinic'],
      ['amenity', 'dentist'],
      ['healthcare', 'laboratory'],
      ['healthcare', 'dentist'],
      ['healthcare', 'clinic']
    ],
    aliases: ['clinic', 'clinics', 'clinica', 'clinicas', 'dentist', 'dentists', 'dentista', 'laboratorio']
  },
  {
    id: 'restaurants',
    label: 'Restaurants',
    tags: [['amenity', 'restaurant']],
    aliases: ['restaurant', 'restaurants', 'restaurante', 'restaurantes']
  },
  {
    id: 'schools',
    label: 'Private schools',
    tags: [
      ['amenity', 'school'],
      ['amenity', 'college']
    ],
    aliases: ['school', 'schools', 'colegio', 'colegios', 'college', 'colleges']
  },
  {
    id: 'cars',
    label: 'Car dealers & workshops',
    tags: [
      ['shop', 'car'],
      ['shop', 'car_repair']
    ],
    aliases: ['car', 'cars', 'mechanic', 'taller', 'talleres', 'concesionario', 'concesionarios']
  },
  {
    id: 'gyms',
    label: 'Gyms',
    tags: [['leisure', 'fitness_centre']],
    aliases: ['gym', 'gyms', 'gimnasio', 'gimnasios']
  },
  {
    id: 'beauty',
    label: 'Beauty',
    tags: [
      ['shop', 'beauty'],
      ['shop', 'hairdresser']
    ],
    aliases: ['beauty', 'belleza', 'hairdresser', 'peluqueria', 'peluquerias', 'barberia']
  },
  {
    id: 'furniture',
    label: 'Furniture shops',
    tags: [['shop', 'furniture']],
    aliases: ['furniture', 'muebles', 'muebleria', 'mueblerias']
  }
]

export const DEFAULT_CITY = 'Barranquilla, Colombia'
