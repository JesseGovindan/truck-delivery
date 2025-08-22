import { existsSync, readFileSync } from "fs"

type TestCase = {
  roads: Road[]
  trips: Trip[]
}

type Road = {
  nodes: [number, number]
  maxWeight: number
  toll: number
}

type Trip = {
  startingPoint: number
  weight: number
}

type Answers = number[][]

main()

function main() {
  const { testCases, answers } = getScenario()

  // console.log(testCases[0])
  for (let i = 0; i < testCases.length; i++) {
  // for (let i = 0; i < 1; i++) {
    const result = solveCase(testCases[i]!)
    console.log('answers', answers[i])
    console.log('result', result)
    const isSame = result.every((v, j) => answers[i]![j] === v)
    console.log(`${i + 1}: ${isSame ? "Passed" : `Failed (${isSame})`}`)
  }
}

function getScenario() {
  const args = process.argv.slice(2)
  if (args.length !== 2) {
    console.error('No files provided. Usage: node main.js <input_file> <output_file>')
    process.exit(1)
  }

  args.slice(0, 2).forEach(filePath => {
    if (!existsSync(filePath)) {
      console.error(`File could not be found: "${filePath}"`)
      process.exit(1)
    }
  })

  const inputContents = readFileSync(args[0]!, 'utf-8')
  const outputContents = readFileSync(args[1]!, 'utf-8')

  return {
    testCases: parseInput(inputContents),
    answers: parseOutput(outputContents),
  }
}

function parseInput(content: string) {
  const lines = content.split('\n')
  const testCaseCount = parseInt(lines[0]!.trim())

  let currentLine = 1
  const readLine = () => {
    const result = lines[currentLine]
    currentLine++
    return result!
  }

  const testCases: TestCase[] = []

  for (let i = 0; i < testCaseCount; i++) {
    testCases.push(parseTestCase(readLine))
  }

  return testCases
}

function parseTestCase(getLine: () => string) {
  let [roadCount, tripCount] = getLine().split(' ').map(l => parseInt(l.trim())) as [number, number]
  roadCount = roadCount - 1

  const roads: Road[] = []
  for (let i = 0; i < roadCount; i++) {
    const roadDetails = getLine().split(' ').map(l => parseInt(l.trim())) as [number, number, number, number]
    roads.push({
      nodes: [roadDetails[0], roadDetails[1]],
      maxWeight: roadDetails[2],
      toll: roadDetails[3],
    })
  }
  
  const trips: Trip[] = []
  for (let i = 0; i < tripCount; i++) {
    const [startingPoint, weight] = getLine().split(' ').map(l => parseInt(l.trim())) as [number, number]
    trips.push({ startingPoint, weight })
  }

  return { roads, trips }
}

function parseOutput(content: string): Answers {
  return content.split('\n')
    .filter(v => !!v)
    .map(l => l.split(':')[1]!.trim().split(' ').map(s => parseInt(s)))
}

function solveCase({ roads, trips }: TestCase): number[] {
  return trips
    .map(trip => {
      // console.log('=================================')
      const tolls = solveTrip(trip, roads)
        .map(r => trip.weight >= r!.maxWeight ? r!.toll : 0)
        // .filter(toll => !!toll)
      
      // console.log('---------------------------------')
      // console.log('tolls', tolls)
      const x = findDivisor(tolls)
      // console.log('divisor', x)
      return x
    })
}

function solveTrip(trip: Trip, roads: Road[], home = 1, currentTrip: Road[] = []): Array<Road | undefined> {
  // console.log('currentTrip', currentTrip)
  // console.log('roads', roads)
  if (!roads.length) {
    return [undefined]
  }

  // roadsGoingHome must have atleast 1 value
  const roadsGoingHome = roads.filter(road => road.nodes.includes(home))
  const routeHome = roadsGoingHome.find(r => r.nodes[0] === trip.startingPoint || r.nodes[1] === trip.startingPoint)
  // console.log('route', routeHome)

  if (routeHome) {
    return currentTrip.concat(routeHome)
  }

  let pathHome: Road[] = []
  roadsGoingHome
  .some((roadHome) => {
    const route = solveTrip(
      trip,
      excludeRoad(roads, roadHome),
      roadHome.nodes.find(x => x !== home)!,
        currentTrip.concat(roadHome),
    )

    if (route.some(road => road === undefined)) return undefined
    pathHome = route as Road[]
  return true
    // return route as Road[]
  })
  // .filter(solution => !!solution)

  // let lowestIndex: number | undefined = undefined
  // const highestFees = 0
  // for (let i = 0; i < possibleSolutions.length; i++) {
  //   const totalFees = possibleSolutions[i].reduce((total, current) => total + current.
  // }

  return currentTrip.concat(pathHome)
}

function findDivisor(tolls: number[]) {
  if (!tolls.length) return 0

  const unique = Array.from(new Set(tolls))
  let result = unique[0]!;
  console.log(result)
  for (let i = 1; i < unique.length; i++) {
    console.log(unique[i])
    if (unique[i] === 0) continue

    result = gcd(result, unique[i]!)
  }
  return result;
}


function gcd(a: number, b: number): number {
  while (b !== 0) {
    const temp = b;
    b = a % b;
    a = temp;
  }
  return a;
}

function excludeRoad(roads: Road[], road: Road) {
  const exlucdedIndex = roads.findIndex(r => r.nodes[0] === road.nodes[0] && r.nodes[1] === r.nodes[1])
  const copy = roads.slice()
  copy.splice(exlucdedIndex, 1)
  return copy
}
