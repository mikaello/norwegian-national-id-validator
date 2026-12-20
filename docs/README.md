norwegian-national-id-validator

# norwegian-national-id-validator

## Table of contents

### Enumerations

- [Gender](enums/Gender.md)
- [IDNumberType](enums/IDNumberType.md)

### Functions

- [NorwegianId](README.md#norwegianid)
- [diffYears](README.md#diffyears)
- [getGender](README.md#getgender)
- [idNumberContainsBirthDate](README.md#idnumbercontainsbirthdate)
- [isValidCheckDigits](README.md#isvalidcheckdigits)
- [isValidDate](README.md#isvaliddate)
- [possibleAgeOfPersonWithIdNumber](README.md#possibleageofpersonwithidnumber)
- [possibleAgesOfPersonWithIdNumber](README.md#possibleagesofpersonwithidnumber)
- [validateNorwegianIdNumber](README.md#validatenorwegianidnumber)
- [possibleBirthDateOfIdNumber](README.md#possibleBirthDateOfIdNumber)

## Functions

The optional `mode` argument accepts [`'legacy'` (default) or `'extended'`](../README.md#validation-modes).
For birth numbers and D-numbers, extended mode accepts both checksum schemes
and disables birth date, age and gender inference. H and FH numbers keep their
existing rules.

### NorwegianId

▸ `Const` **NorwegianId**(`idNumber`, `mode?`): `Object`

Object-oriented API for Norwegian National ID Validator

**`example`**
```javascript
import { NorwegianId } from 'norwegian-national-id-validator';

const valid = NorwegianId('0000000000');
```

#### Parameters

| Name | Type | Description |
| :------ | :------ | :------ |
| `idNumber` | `string` | norwegian social security number |
| `mode?` | `ValidationMode` | Defaults to `'legacy'` |

#### Returns

`Object`

| Name | Type |
| :------ | :------ |
| `age` | () => `number` \| `undefined` |
| `idNumber` | `string` |
| `isBirthNumber` | () => `boolean` |
| `isDNumber` | () => `boolean` |
| `isFemale` | () => `boolean` |
| `isFhNumber` | () => `boolean` |
| `isHNumber` | () => `boolean` |
| `isMale` | () => `boolean` |
| `isValid` | () => `boolean` |
| `birthDate` | () => `Date` \| `undefined` |

___

### diffYears

▸ `Private` **diffYears**(`startDate`, `endDate`): `number`

Calculated the difference betweeen two dates.

#### Parameters

| Name | Type | Description |
| :------ | :------ | :------ |
| `startDate` | `Date` | Date instance |
| `endDate` | `Date` | Date instance |

#### Returns

`number`

___

### getGender

▸ **getGender**(`elevenDigits`, `mode?`): [`Gender`](enums/Gender.md) \| `undefined`

Returns the gender based of ID number. Returns `undefined` when no gender
information is available.

#### Parameters

| Name | Type | Description |
| :------ | :------ | :------ |
| `elevenDigits` | `string` | ID number |
| `mode?` | `ValidationMode` | Defaults to `'legacy'` |

#### Returns

[`Gender`](enums/Gender.md) \| `undefined`

___

### idNumberContainsBirthDate

▸ **idNumberContainsBirthDate**(`elevenDigits`, `mode?`): `boolean`

Check whether a birth date can be inferred in this mode.

#### Parameters

| Name | Type | Description |
| :------ | :------ | :------ |
| `elevenDigits` | `string` | idNumber |
| `mode?` | `ValidationMode` | Defaults to `'legacy'` |

#### Returns

`boolean`

___

### isValidCheckDigits

▸ `Private` **isValidCheckDigits**(`elevenDigits`, `mode?`): `boolean`

#### Parameters

| Name | Type |
| :------ | :------ |
| `elevenDigits` | `string` |
| `mode?` | `ValidationMode` |

#### Returns

`boolean`

___

### isValidDate

▸ **isValidDate**(`date`, `expectedYear`, `expectedMonth`, `expectedDay`): `boolean`

Checks if a date is valid against another

#### Parameters

| Name | Type | Description |
| :------ | :------ | :------ |
| `date` | `Date` | Date instance |
| `expectedYear` | `string` |  |
| `expectedMonth` | `string` |  |
| `expectedDay` | `string` |  |

#### Returns

`boolean`

___

### possibleAgeOfPersonWithIdNumber

▸ **possibleAgeOfPersonWithIdNumber**(`elevenDigits`, `mode?`): `number` \| `undefined`

Returns the age of a person with given Norwegian national identity number.
Returns `undefined` when birth date could not be determined (e.g. for FH-numbers and invalid ID-numbers).

#### Parameters

| Name | Type | Description |
| :------ | :------ | :------ |
| `elevenDigits` | `string` | Identification number |
| `mode?` | `ValidationMode` | Defaults to `'legacy'` |

#### Returns

`number` \| `undefined`

___

### possibleAgesOfPersonWithIdNumber

▸ **possibleAgesOfPersonWithIdNumber**(`elevenDigits`, `mode?`): `number`[]

Find possible age of person based of ID number

#### Parameters

| Name | Type | Description |
| :------ | :------ | :------ |
| `elevenDigits` | `string` | Identification number |
| `mode?` | `ValidationMode` | Defaults to `'legacy'` |

#### Returns

`number`[]

___

### validateNorwegianIdNumber

▸ **validateNorwegianIdNumber**(`idNumber`, `mode?`): `boolean`

Checks if the given value is a valid Norwegian national identity number.

**`example`**
```javascript
import { validateNorwegianIdNumber } from 'norwegian-national-id-validator';
const valid = validateNorwegianIdNumber(0000000000);
```

#### Parameters

| Name | Type | Description |
| :------ | :------ | :------ |
| `idNumber` | `string` | social security number |
| `mode?` | `ValidationMode` | Defaults to `'legacy'` |

#### Returns

`boolean`

`true` for valid, and `false` for invalid ID number.

___

### possibleBirthDateOfIdNumber

▸ **possibleBirthDateOfIdNumber**(`elevenDigits`, `mode?`): `Date` \| `undefined`

Returns the birth date of a person with the given Norwegian national identity number as Date object. Returns `undefined` when birth date could not be determined (e.g. for FH-numbers and invalid ID-numbers).

#### Parameters

| Name | Type | Description |
| :------ | :------ | :------ |
| `elevenDigits` | `string` | Identification number |
| `mode?` | `ValidationMode` | Defaults to `'legacy'` |

#### Returns

`Date` \| `undefined`