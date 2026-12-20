# norwegian-national-id-validator

[![npm](https://img.shields.io/npm/v/norwegian-national-id-validator.svg?style=flat-square)](https://www.npmjs.com/package/norwegian-national-id-validator)

Validate Norwegian national identity numbers ([birth number](https://en.wikipedia.org/wiki/National_identification_number#Norway) ([fødselsnummer](https://no.wikipedia.org/wiki/F%C3%B8dselsnummer)), D-number, H-number and FH-number).

The npm package exports TypeScript and Flow types.
The Flow types are generated with [Flowgen](https://github.com/joarwilk/flowgen).

## Installation

Install the package via `npm`:

```
npm install norwegian-national-id-validator
```

## Usage

This package exports a functional and object-oriented API for your convenience.

### Validation modes

The optional second argument to `NorwegianId` and the functional ID helpers
selects a validation mode. The default stays the same regardless of the date.

- `'legacy'` (default) requires a first check remainder of 0 and retains
  birth date, age and gender estimates for valid IDs where available.
- `'extended'` accepts both existing and [2032 birth numbers and D-numbers](https://skatteetaten.github.io/folkeregisteret-api-dokumentasjon/nytt-fodselsnummer-fra-2032/).
  The first remainder may be 0, 1, 2 or 3. The second must still be 0.

Both series can have a first remainder of 0. If an ID may have been assigned
from 2032 onwards, use `'extended'` even for people born before 2032.
This mode uses 20YY only to check the calendar date. For birth numbers and
D-numbers it returns `undefined` for birth date, age and gender, and `false`
for both gender predicates. Obtain these details separately from the population
register. H and FH numbers keep their existing rules in both modes.

```js
import {
  NorwegianId,
  validateNorwegianIdNumber,
} from 'norwegian-national-id-validator';

validateNorwegianIdNumber('30108299939'); // false
validateNorwegianIdNumber('30108299939', 'extended'); // true

const id = NorwegianId('30108299920', 'extended');
id.isValid(); // true
id.birthDate(); // undefined
```

### Object-oriented API

```js
import { NorwegianId } from 'norwegian-national-id-validator';

const validation = NorwegianId('29029600013');

console.log(validation.isValid());
// => true

console.log(validation.isBirthNumber());
// => true

console.log(validation.isDNumber());
// => false

console.log(validation.isHNumber());
// => false

console.log(validation.isFhNumber());
// => false

console.log(validation.isMale());
// => false

console.log(validation.isFemale());
// => true

console.log(validation.age());
// => 24

console.log(validation.birthDate());
// => Thu Feb 29 1996 [...]
```

In legacy mode, `birthDate()` and `age()` for D-numbers are estimates based on
[Skatteetaten’s allocation table](https://skatteetaten.github.io/folkeregisteret-api-dokumentasjon/utvidelse-av-d-nummerserien/).
A valid D-number can fall outside the table. In that case both methods return
`undefined`. Validation checks the calendar date and check digits independently.

### Functional API

#### validateNorwegianIdNumber(value)

This function checks if the given value is a valid Norwegian national identity number.
Returns `true` for valid, and `false` for invalid ID-number.

**Examples**

```js
import { validateNorwegianIdNumber } from 'norwegian-national-id-validator';

validateNorwegianIdNumber('29029900157');
// => false

validateNorwegianIdNumber('29029600013');
// => true
```

#### possibleAgeOfPersonWithIdNumber(value)

This function returns the age of a person with given Norwegian national identity number.

Returns `undefined` when birth date could not be determined (e.g. for _FH-numbers_ and invalid ID-numbers).

**Examples**

```js
import { possibleAgeOfPersonWithIdNumber } from 'norwegian-national-id-validator';

// Ages as of 18 June 2017
possibleAgeOfPersonWithIdNumber('03111590981');
// => 1

possibleAgeOfPersonWithIdNumber('03110175255');
// => 15
```

## Documentation

Apart from this README, you can find details and examples of using the SDK in the following places:

- [SDK Documentation](docs/README.md)
- [Examples](examples/)

## Tests

To run the tests for this module:

```
npm test
```

## Other relevant projects

- [Censorbot by Vipps](https://github.com/vippsas/vipps-developers/tree/master/housekeeping/censorbot):
  Censorbot looks for patterns in numbers containing 11 digits posted in Slack, using this package.
- [ng-input-validators](https://github.com/hansamaligamage/ng-input-validations/tree/master/input-validations):
  Code samples for Angular.
- [cobraz/norwegian-ssn-graphql-scalar](https://github.com/cobraz/norwegian-ssn-graphql-scalar):
  Custom GraphQL scalar type that utilizes this library.

## License

[MIT](LICENSE)
