import { set as setDate, reset as resetDate } from 'mockdate';
import { register, unregister } from 'timezone-mock';

import { validNumbers } from './listOfPersonalIdNumbers';
import {
  possibleAgeOfPersonWithIdNumber,
  validateNorwegianIdNumber,
  diffYears,
  isValidDate,
  getGender,
  Gender,
  NorwegianId,
  isValidCheckDigits,
  idNumberContainsBirthDate,
  possibleAgesOfPersonWithIdNumber,
  possibleBirthDateOfIdNumber,
} from '../src/index';

describe('Norwegian ID number validation', () => {
  it('works for valid birth numbers for men born on 1. Jan 1901', () => {
    for (const number of validNumbers['01-01-1901'].men) {
      expect(validateNorwegianIdNumber(number)).toBeTruthy();
    }
  });

  it('works for valid birth numbers for women born on 1. Jan 1901', () => {
    for (const number of validNumbers['01-01-1901'].women) {
      expect(validateNorwegianIdNumber(number)).toBeTruthy();
    }
  });

  it('knows that no one could possibly be born on 29. Feb 1999', () => {
    expect(validateNorwegianIdNumber('29029900157')).toBeFalsy();
  });

  it('knows that it is possible to be born on 29. Feb 1996', () => {
    expect(validateNorwegianIdNumber('29029600013')).toBeTruthy();
  });

  it('does not accept future valid ID numbers', () => {
    expect(validateNorwegianIdNumber('24088951559')).toBeFalsy();
  });

  it('does not accept ID numbers with invalid check digits', () => {
    expect(validateNorwegianIdNumber('81234567803')).toBeFalsy();
    expect(validateNorwegianIdNumber('01415612381')).toBeFalsy();
    expect(validateNorwegianIdNumber('03119975255')).toBeFalsy();
    expect(validateNorwegianIdNumber('67047000658')).toBeFalsy();
  });

  it('works with D numbers', () => {
    for (const number of validNumbers.DNumbers) {
      expect(NorwegianId(number).isDNumber()).toBeTruthy();
    }
  });

  it.each([
    ['71106177273', 1961],
    ['71019762194', 1997],
    ['71019799918', 1997],
    ['60101010085', 1910], // Issue #30
    ['41015859952', 1858],
    ['41013919966', 1939],
    // Skatteetaten examples with the synthetic month offset removed and checksums recalculated.
    ['41014061078', 1940],
    ['41014065685', 1940],
    ['41014075648', 1940],
    ['41010021861', 2000],
    ['41010025026', 2000],
    ['41010034467', 2000],
  ] as const)('uses the D-number allocation table for %s', (number, year) => {
    const id = NorwegianId(number);
    expect(id.isDNumber()).toBe(true);
    expect(id.birthDate()?.getFullYear()).toBe(year);
  });

  it('validates D numbers independently of the allocation table', () => {
    const id = NorwegianId('41015759931');
    expect(id.isDNumber()).toBe(true);
    expect(id.birthDate()).toBeUndefined();
    expect(id.age()).toBeUndefined();
    expect(validateNorwegianIdNumber('71049950041')).toBe(false);
    expect(validateNorwegianIdNumber('69029912386')).toBe(false);
  });

  it('does not accept non D numbers when checking for D number', () => {
    expect(NorwegianId('03111590981').isValid()).toBeTruthy();
    expect(NorwegianId('03111590981').isDNumber()).toBeFalsy();

    expect(NorwegianId('03115690905').isValid()).toBeTruthy();
    expect(NorwegianId('03115690905').isDNumber()).toBeFalsy();
  });

  it('works with FH numbers', () => {
    expect(validateNorwegianIdNumber('81234567802')).toBeTruthy();
    expect(validateNorwegianIdNumber('91234567883')).toBeTruthy();
  });

  it('works with H numbers', () => {
    expect(validateNorwegianIdNumber('01415612385')).toBeTruthy();

    expect(isValidCheckDigits('01535612303')).toBeTruthy();
    expect(validateNorwegianIdNumber('01535612303')).toBeFalsy();
  });

  it('works with birth numbers from the Norsk Helsenett Testaktoerer', () => {
    for (const number of validNumbers.NorskHelsenettTestaktoerer) {
      expect(validateNorwegianIdNumber(number)).toBeTruthy();
    }

    // Testpasient 6 (issue #33)
    expect(NorwegianId('70019950032').birthDate()).toEqual(
      new Date(1899, 0, 30),
    );
    expect(validateNorwegianIdNumber('70019950031')).toBeFalsy();
  });
});

describe('A Norwegian person number (last 5 digits of ID number)', () => {
  beforeEach(() => {
    setDate('06/18/2017');
  });
  afterEach(() => {
    resetDate();
  });

  it('estimates ages for D numbers issued for people born in the 2000s', () => {
    expect(possibleAgeOfPersonWithIdNumber('71010073132')).toBe(17);
    expect(possibleAgeOfPersonWithIdNumber('50101099943')).toBe(6);
  });

  it('validates a D number without returning a future birth date', () => {
    setDate(new Date(2038, 11, 31, 23, 59, 59));
    const id = NorwegianId('41013920182');
    expect(id.isDNumber()).toBe(true);
    expect(id.birthDate()).toBeUndefined();
    expect(id.age()).toBeUndefined();

    setDate(new Date(2039, 0, 1));
    expect(id.birthDate()).toEqual(new Date(2039, 0, 1));
    expect(id.age()).toBe(0);
  });

  it('belongs to a person born in the 1900s if the three first digits are in the [0, 500) range', () => {
    expect(possibleAgeOfPersonWithIdNumber('03119849925')).toBe(18);
  });

  it('belongs to a person born in the 1800s or 2000s if the three first digits are in the [500, 750) range', () => {
    expect(possibleAgeOfPersonWithIdNumber('04119850938')).toBe(118);
    expect(possibleAgeOfPersonWithIdNumber('04110250989')).toBe(14);
  });

  it('belongs to a person born in the 1900s or 2000s if the three first digits are in the [900, 1000) range', () => {
    expect(possibleAgeOfPersonWithIdNumber('03111590981')).toBe(1);
    expect(possibleAgeOfPersonWithIdNumber('03115690905')).toBe(60);
  });

  it('belongs to a person born in the 2000s if the three first digits are in the [750, 900) range', () => {
    expect(possibleAgeOfPersonWithIdNumber('03110175255')).toBe(15);
    expect(possibleAgeOfPersonWithIdNumber('03119975246')).toBeUndefined();
  });

  it('is not part of an FH number', () => {
    expect(possibleAgeOfPersonWithIdNumber('83119849925')).toBeUndefined();
  });

  it('cannot be meaningfully extracted from an ID number shorter than 11 digits', () => {
    for (const length in [...Array(11).keys()]) {
      expect(
        possibleAgeOfPersonWithIdNumber('1'.repeat(Number(length))),
      ).toBeUndefined();
    }
  });

  it('is male if third digit in the person number is odd', () => {
    expect(getGender('03119849925')).toEqual(Gender.Male);
  });
});

describe('helper functions', () => {
  test('diffYears() returns 0 when no diff', () => {
    expect(diffYears(new Date(), new Date())).toBe(0);
  });

  test('diffYears() returns correct diff for same dates two year apart', () => {
    expect(diffYears(new Date('1995-12-17'), new Date('1993-12-17'))).toBe(2);
  });

  test('diffYears() returns negative number when first argument is later in time', () => {
    expect(diffYears(new Date('1993-12-17'), new Date('1995-12-17'))).toBe(-2);
  });

  test('diffYears() returns one year diff when it only is one and a half year difference', () => {
    expect(diffYears(new Date('1995-01-01'), new Date('1993-06-01'))).toBe(1);
  });

  test('diffYears() counts leap day birthday on Feb 28 in non-leap years', () => {
    const leapDayBirth = new Date('2000-02-29');
    expect(diffYears(new Date('2025-02-27'), leapDayBirth)).toBe(24);
    expect(diffYears(new Date('2025-02-28'), leapDayBirth)).toBe(25);
    expect(diffYears(new Date('2025-03-01'), leapDayBirth)).toBe(25);
    // Actual leap day — birthday on Feb 29
    expect(diffYears(new Date('2024-02-28'), leapDayBirth)).toBe(23);
    expect(diffYears(new Date('2024-02-29'), leapDayBirth)).toBe(24);
    expect(diffYears(new Date('2024-03-01'), leapDayBirth)).toBe(24);
  });

  test('isValiddate() returns valid for valid dates', () => {
    expect(
      isValidDate(new Date('1995-01-20'), '1995', '01', '20'),
    ).toBeTruthy();
    expect(
      isValidDate(new Date('2020-02-29'), '2020', '02', '29'),
    ).toBeTruthy();
  });

  test('isValiddate() returns invalid for leap date not in leap year', () => {
    expect(isValidDate(new Date('2019-02-29'), '2019', '02', '29')).toBeFalsy();
  });

  test('isValiddate() returns invalid when expectations is not met', () => {
    expect(isValidDate(new Date('2019-01-15'), '2000', '01', '15')).toBeFalsy();
    expect(isValidDate(new Date('not good'), '2000', '01', '15')).toBeFalsy();
  });
});

describe('does not care about current users timezone', () => {
  beforeEach(() => {
    register('US/Pacific');
  });
  afterEach(() => {
    unregister();
  });
  test('isValidDate() and ISO date has no timestamp can be falsy', () => {
    expect(isValidDate(new Date('1984-11-28'), '1984', '11', '28')).toBeFalsy();
  });
  test('isValidDate() and ISO date has timestamp is truthy', () => {
    expect(
      isValidDate(new Date('1984-11-28T00:00:00'), '1984', '11', '28'),
    ).toBeTruthy();
  });
  it('validateNorwegianIdNumber() works for valid birth numbers for men born on 1. Jan 1901', () => {
    for (const number of validNumbers['01-01-1901'].men) {
      expect(validateNorwegianIdNumber(number)).toBeTruthy();
    }
  });
  it('validateNorwegianIdNumber() works for valid birth numbers for women born on 1. Jan 1901', () => {
    for (const number of validNumbers['01-01-1901'].women) {
      expect(validateNorwegianIdNumber(number)).toBeTruthy();
    }
  });
});

describe('2032 birth and D numbers', () => {
  // Skatteetaten's examples have first remainders 0 and 1 respectively.
  it('defaults to legacy validation and inference', () => {
    const value = '30108299920';
    expect(NorwegianId(value).birthDate()).toEqual(new Date(1982, 9, 30));
    expect(getGender(value, 'legacy')).toBe(Gender.Male);
    expect(validateNorwegianIdNumber('30108299939')).toBe(false);
    expect(NorwegianId('30108299939', 'legacy').isValid()).toBe(false);
  });

  it.each(['30108299939', '01019912384', '01019912392', '41019912378'])(
    'only accepts the new check digits in %s in extended mode',
    (value) => {
      expect(isValidCheckDigits(value)).toBe(false);
      expect(isValidCheckDigits(value, 'legacy')).toBe(false);
      expect(isValidCheckDigits(value, 'extended')).toBe(true);
      expect(validateNorwegianIdNumber(value)).toBe(false);
      expect(validateNorwegianIdNumber(value, 'extended')).toBe(true);
    },
  );

  it.each(['30108299920', '30108299939', '41019912351', '41019912378'])(
    'validates %s without inferring personal information in extended mode',
    (value) => {
      const id = NorwegianId(value, 'extended');
      expect(id.isValid()).toBe(true);
      expect(id.isDNumber()).toBe(value.startsWith('4'));
      expect(id.isBirthNumber()).toBe(value.startsWith('3'));
      expect(id.isMale()).toBe(false);
      expect(id.isFemale()).toBe(false);
      expect(id.birthDate()).toBeUndefined();
      expect(id.age()).toBeUndefined();
      expect(getGender(value, 'extended')).toBeUndefined();
      expect(idNumberContainsBirthDate(value, 'extended')).toBe(false);
      expect(possibleBirthDateOfIdNumber(value, 'extended')).toBeUndefined();
      expect(
        possibleAgeOfPersonWithIdNumber(value, 'extended'),
      ).toBeUndefined();
      expect(possibleAgesOfPersonWithIdNumber(value, 'extended')).toEqual([]);
    },
  );

  it('checks calendar dates without inferring a century', () => {
    // A zero remainder allows both schemes. 29 February exists in 2000 but not 1900.
    expect(isValidCheckDigits('29020012380')).toBe(true);
    expect(validateNorwegianIdNumber('29020012380')).toBe(false);
    expect(validateNorwegianIdNumber('29020012380', 'extended')).toBe(true);
    expect(validateNorwegianIdNumber('29020012399', 'extended')).toBe(true);
    expect(validateNorwegianIdNumber('24088951502', 'extended')).toBe(true);
    expect(validateNorwegianIdNumber('69029912394', 'extended')).toBe(false);
    expect(validateNorwegianIdNumber('31049912369', 'extended')).toBe(false);
  });

  it.each(['legacy', 'extended'] as const)(
    'omits personal information for invalid IDs in %s mode',
    (mode) => {
      for (const value of ['01019912377', '70019950031', '29029900157']) {
        const id = NorwegianId(value, mode);
        expect(id.isValid()).toBe(false);
        expect(id.age()).toBeUndefined();
        expect(id.birthDate()).toBeUndefined();
        expect(getGender(value, mode)).toBeUndefined();
        expect(possibleBirthDateOfIdNumber(value, mode)).toBeUndefined();
        expect(possibleAgesOfPersonWithIdNumber(value, mode)).toEqual([]);
      }
    },
  );

  it('keeps H and FH numbers on their original rules', () => {
    expect(NorwegianId('01415612385', 'extended').isHNumber()).toBe(true);
    expect(getGender('01415612385', 'extended')).toBe(Gender.Male);
    expect(NorwegianId('81234567802', 'extended').isFhNumber()).toBe(true);
  });

  it.each([
    '41019912394', // first remainder 4
    '01019912377', // wrong second check digit
    '01415612393', // H number
    '81234567810', // FH number
  ])('rejects %s even in extended mode', (value) => {
    expect(isValidCheckDigits(value, 'extended')).toBe(false);
    expect(validateNorwegianIdNumber(value, 'extended')).toBe(false);
  });
});
