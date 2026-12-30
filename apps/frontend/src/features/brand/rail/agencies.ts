import ica from '~pages/Landing/Home/assets/images/restricted__ica.png'
import moe from '~pages/Landing/Home/assets/images/restricted__moe.png'
import mom from '~pages/Landing/Home/assets/images/restricted__mom.png'
import msf from '~pages/Landing/Home/assets/images/restricted__msf.png'
import pa from '~pages/Landing/Home/assets/images/restricted__pa.png'

import cpf from './assets/restricted__cpf.svg'
import govtech from './assets/restricted__govtech.webp'
import hdb from './assets/restricted__hdb.webp'
import lta from './assets/restricted__lta.svg'
import mha from './assets/restricted__mha.webp'
import mindef from './assets/restricted__mindef.webp'
import nhg from './assets/restricted__nhg.webp'
import nuhs from './assets/restricted__nuhs.webp'
import ogp from './assets/restricted__ogp.svg'
import pub from './assets/restricted__pub.svg'
import scdf from './assets/restricted__scdf.webp'
import sgh from './assets/restricted__sgh.webp'
import singhealth from './assets/restricted__singhealth.jpeg'
import spf from './assets/restricted__spf.webp'
import sportsg from './assets/restricted__sportsg.webp'

// Reserve the intrinsic widths before the images load so the loop never jumps.
export const agencies = [
  { name: 'Ministry of Education', src: moe, ratio: 59 / 48 },
  { name: 'Ministry of Defence', src: mindef, ratio: 210 / 76 },
  { name: 'Singapore Police Force', src: spf, ratio: 1 },
  { name: "People's Association", src: pa, ratio: 53 / 48 },
  { name: 'National University Health System', src: nuhs, ratio: 181 / 137 },
  { name: 'NHG', src: nhg, ratio: 223 / 144 },
  { name: 'GovTech', src: govtech, ratio: 337 / 144 },
  {
    name: 'Ministry of Social and Family Development',
    src: msf,
    ratio: 89 / 48,
  },
  { name: 'Land Transport Authority', src: lta, ratio: 222.88 / 63.19 },
  { name: 'PUB', src: pub, ratio: 220 / 41 },
  { name: 'Singapore Civil Defence Force', src: scdf, ratio: 517 / 144 },
  { name: 'SingHealth', src: singhealth, ratio: 212 / 144 },
  { name: 'Ministry of Manpower', src: mom, ratio: 94 / 48 },
  { name: 'Immigration & Checkpoints Authority', src: ica, ratio: 94 / 48 },
  { name: 'Housing & Development Board', src: hdb, ratio: 1 },
  { name: 'Singapore General Hospital', src: sgh, ratio: 485 / 144 },
  { name: 'Open Government Products', src: ogp, ratio: 128 / 33 },
  { name: 'Ministry of Home Affairs', src: mha, ratio: 1 },
  { name: 'CPF Board', src: cpf, ratio: 29.414 / 33.073 },
  { name: 'Sport Singapore', src: sportsg, ratio: 269 / 144 },
]
