// Every component, property, hook and method a page may use. Blood's engine takes the same list.
const set = s => new Set(s.trim().split(/\s+/))
const BOX = 'w h minW maxW minH maxH grow gap pad align justify bg color border borderW borders radius shadow opacity frost clip x y hover press motion enter label tip cursor onPress onDrag onHover onWheel'
export const EVENTS = set('onPress onDrag onHover onChange onEnter onClose onSize onWheel')
export const PRIMS = new Map(Object.entries({
  Col: BOX, Row: BOX + ' wrap', Grid: BOX + ' cols minCol', Stack: BOX, Scroll: BOX + ' dir stick to',
  List: BOX + ' items item itemH stick to', Layer: BOX + ' place dim onClose',
  Text: 'size weight font color bg italic underline strike upper lines align leading track w minW maxW minH grow pad opacity x y turn select label onPress hover tip mono',
  Entry: 'value onChange onEnter placeholder label type lines focus w h minW maxW grow size font color bg border borderW borders radius pad align weight italic leading track mono off',
  Icon: 'name size color label opacity x y stroke spin tip onPress',
  Image: 'src w h minW maxW grow radius fit label opacity x y onPress',
  Draw: 'w h minW maxW minH maxH grow view label opacity x y bg radius onPress onDrag onHover onWheel cursor clip',
  Markdown: 'text w maxW grow size font color', Code: 'text lang lines w maxW grow size bg radius stick',
  Space: 'w h', Outlet: 'w h page params keys radius border borderW shadow label', Embed: 'page params w h minW maxW minH maxH grow radius border borderW shadow bg pad label keys', Preview: 'page w h view style frame radius border borderW label x y', Trusted: 'do kind w label size icon off',
}).map(([k, v]) => [k, set(v)]))
const INK = 'fill stroke strokeW cap dash opacity motion turn onPress'
export const SHAPES = new Map(Object.entries({
  Path: INK + ' d evenodd', Circle: INK + ' cx cy r', Rect: INK + ' x y w h r', Line: INK + ' x1 y1 x2 y2', Arc: INK + ' cx cy r from to',
  Poly: INK + ' points closed evenodd', Label: 'x y size weight font color anchor base opacity italic track turn', Group: 'x y turn clip',
}).map(([k, v]) => [k, set(v)]))
export const HOOKS = set('useState useSaved useRef useMemo useEffect useInterval useNow useKey useRecords useRecord useStyle useScreen useWindowButtons useAudio')
export const NAMES = set('Math JSON Object Array String Number Boolean Date Map Set RegExp Error parseInt parseFloat isNaN isFinite NaN Infinity undefined console app screen today now Fragment Styled')
// What values can do. A page that uses another method is refused with these to choose from.
export const METHODS = set(`length map filter find findIndex findLast findLastIndex some every reduce reduceRight forEach includes indexOf lastIndexOf slice splice push pop shift unshift concat
 join reverse sort flat flatMap fill at keys values entries with toSorted toReversed toSpliced copyWithin split trim trimStart trimEnd toUpperCase toLowerCase startsWith endsWith padStart padEnd repeat replace replaceAll
 match matchAll search test exec charAt charCodeAt codePointAt substring localeCompare normalize toFixed toString toPrecision toLocaleString toLocaleDateString toLocaleTimeString valueOf
 get set has add delete clear size where by put remove
 getTime getFullYear getMonth getDate getDay getHours getMinutes getSeconds getMilliseconds getTimezoneOffset getUTCFullYear getUTCMonth getUTCDate getUTCDay getUTCHours getUTCMinutes getUTCSeconds getUTCMilliseconds
 setTime setFullYear setMonth setDate setHours setMinutes setSeconds setMilliseconds setUTCFullYear setUTCMonth setUTCDate setUTCHours setUTCMinutes setUTCSeconds setUTCMilliseconds toISOString toJSON toDateString
 abs acos asin atan atan2 cbrt ceil cos cosh exp floor hypot log log10 log2 max min pow random round sign sin sinh sqrt tan tanh trunc PI E SQRT2 LN2 LN10
 parse stringify assign freeze fromEntries hasOwn isArray from of isInteger isFinite isNaN isSafeInteger parseInt parseFloat MAX_SAFE_INTEGER MIN_SAFE_INTEGER EPSILON POSITIVE_INFINITY NEGATIVE_INFINITY MAX_VALUE
 fromCharCode fromCodePoint UTC now groupBy message stack name current global index groups lastIndex source flags playSound speak stop listen stopListening select clearSelection startDrag moveDrag endDrag cancelDrag setOver moveByKey`)
export const SYNTAX = set(`Program ImportDeclaration ImportSpecifier ImportDefaultSpecifier ExportNamedDeclaration ExportDefaultDeclaration ExportSpecifier FunctionDeclaration FunctionExpression ArrowFunctionExpression
 VariableDeclaration VariableDeclarator ExpressionStatement ReturnStatement IfStatement ForStatement ForOfStatement ForInStatement WhileStatement DoWhileStatement BreakStatement ContinueStatement SwitchStatement SwitchCase
 BlockStatement ThrowStatement TryStatement CatchClause EmptyStatement LabeledStatement Identifier Literal TemplateLiteral TemplateElement ArrayExpression ObjectExpression Property SpreadElement RestElement ArrayPattern ObjectPattern AssignmentPattern
 UnaryExpression UpdateExpression BinaryExpression LogicalExpression AssignmentExpression ConditionalExpression CallExpression NewExpression MemberExpression ChainExpression SequenceExpression
 JSXElement JSXFragment JSXOpeningElement JSXClosingElement JSXOpeningFragment JSXClosingFragment JSXAttribute JSXSpreadAttribute JSXIdentifier JSXMemberExpression JSXExpressionContainer JSXEmptyExpression JSXText`)
export const FONTS = set('sans serif mono grotesk geo rounded didone slab display black condensed type hand script pixel terminal')
export const ICONS = set(`home board check chat more menu plus minus close arrow-left arrow-right arrow-up arrow-down chevron-left chevron-right chevron-up chevron-down send stop undo redo search filter settings user users calendar clock bell link external
 trash edit star heart tag copy folder file chart list grid git-pull-request git-merge code globe book bolt eye eye-off claude codex antigravity opencode
 play pause skip-back skip-forward repeat shuffle volume mute music mic headphones radio camera image video film tv map pin compass navigation car bike bus train plane ship rocket walk
 sun moon cloud rain snow wind storm drop flame thermometer umbrella leaf flower tree sprout paw fish bug mountain wave
 coffee cup wine pizza apple egg carrot bread cake utensils pot cart bag basket gift credit-card wallet coins dollar receipt percent bank trending-up trending-down pie activity target trophy medal crown flag
 lock unlock key shield alert info help ban wifi battery plug power cpu server database terminal monitor phone tablet laptop keyboard mouse printer gamepad dice puzzle chess
 mail inbox archive bookmark paperclip clipboard note newspaper quote pen brush palette scissors ruler layers box package truck store building house bed bath door sofa lamp tool hammer wrench gear
 smile frown meh brain lightbulb graduation school baby dumbbell run heart-pulse pill stethoscope syringe tooth glasses shirt watch hourglass timer alarm history refresh spinner download upload share save login logout
 sliders toggle move maximize minimize expand collapse columns rows sidebar layout table kanban at-sign hash phone-call message voicemail thumbs-up thumbs-down sparkles wand magnet atom flask telescope microscope planet satellite ghost anchor feather key-round tent`)
