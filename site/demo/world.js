// What is in the Vampi of this site before anybody does something: apps of the library that were kept and opened, with the
// samples they bring. A recorded run begins with the same, see site/record.mjs.
export const PAGES = ['board', 'twelve-weeks', 'day-in-144', 'delivery-rounds', 'supper-year', 'training-load']
export const NAME = 'Studio'
// A frame that is none, so that an app can stand alone in a page. Any style may replace the frame.
export const ALONE = `export const style = { title: 'On its own', about: 'A page with nothing around it', dark: true }
export function WideFrame() { return <Outlet w={screen.width} h={screen.height} /> }
export function PhoneFrame() { return <Outlet w={screen.width} h={screen.height} /> }
`
