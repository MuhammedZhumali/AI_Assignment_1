export function validateSchema(schema) {
  for (const [name, p] of Object.entries(schema)) {
    if (!p || !['number', 'float', 'int'].includes(p.type) || typeof p.critical !== 'boolean' ||
        !Number.isSafeInteger(p.size_bytes) || p.size_bytes < 1 ||
        ![p.weight,p.nominal,p.op_min,p.op_max,p.phys_min,p.phys_max].every(Number.isFinite) ||
        p.weight < 0 || !(p.phys_min <= p.op_min && p.op_min < p.nominal &&
        p.nominal < p.op_max && p.op_max <= p.phys_max)) {
      throw new RangeError('INVALID_SCHEMA: ' + name);
    }
  }
}

export function classify(records, satellites, schema) {
  validateSchema(schema);
  const candidates = [], rejected = [];
  for (const [index, record] of records.entries()) {
    const { satellite_id, timestamp, parameter, value } = record ?? {};
    const p = Object.hasOwn(schema, parameter) ? schema[parameter] : undefined;
    let reason;
    if (!satellites.includes(satellite_id)) reason = 'UNKNOWN_SATELLITE';
    else if (!p) reason = 'UNKNOWN_PARAMETER';
    else if (!Number.isFinite(value) || (p.type === 'int' && !Number.isInteger(value)) || !Number.isSafeInteger(timestamp)) reason = 'INVALID_TYPE';
    else if (value < p.phys_min || value > p.phys_max) reason = 'OUT_OF_RANGE';
    if (reason) {
      rejected.push({index, reason});
      continue;
    }
    const anomaly = value < p.op_min || value > p.op_max;
    const limit = value < p.op_min ? p.op_min : p.op_max;
    const score = anomaly ? p.weight * Math.abs(value - p.nominal) / Math.abs(limit - p.nominal) : 0;
    candidates.push({index, timestamp, parameter, bytes: 5 + p.size_bytes, score,
      classification: anomaly ? 'ANOMALY' : 'NOMINAL', critical: p.critical});
  }
  return {candidates, rejected};
}
