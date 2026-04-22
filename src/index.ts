import { Probot } from 'probot'
import { register } from './handlers'

export default (app: Probot) => {
  register(app)
}
