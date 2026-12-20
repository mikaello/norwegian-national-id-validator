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

### Birth numbers and D-numbers issued from 2032

The validator accepts [Skatteetaten’s 2032 check digits](https://skatteetaten.github.io/folkeregisteret-api-dokumentasjon/nytt-fodselsnummer-fra-2032/)
alongside existing numbers. H and FH numbers keep their original checks.

A first check remainder of 1, 2 or 3 identifies the new series. A remainder of
0 is valid in both series. By default the library applies the old rules to
that case for compatibility, which can give an incorrect age or gender or
reject a new number. When the assignment is known to be from 2032 onwards,
pass `'2032'` as the second argument, regardless of the person's birth year.

```js
const id = NorwegianId('01019912368', '2032');
id.isValid(); // true
id.birthDate(); // undefined
getGender('01019912368', '2032'); // undefined
```

The same argument works with the functional validation, birth date and age
helpers. For the new series, validation checks the calendar using 20YY.
Birth date, age and gender are unavailable, and both gender predicates return
`false`. Use separate population register fields for these details.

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

For D-numbers, `birthDate()` and `age()` are estimates based on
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

possibleAgeOfPersonWithIdNumber('03111590925');
// => 1

possibleAgeOfPersonWithIdNumber('03110175225');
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
