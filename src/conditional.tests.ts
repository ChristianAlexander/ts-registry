import { expect } from 'chai';
import { conditional, Registry } from '.';
import { Initializer } from './registry';

describe('conditional', () => {
  interface Services {
    enabled: boolean;
    prefix: string;
    message: string;
  }

  it('only runs the selected initializer and passes through the getter', () => {
    const registry = new Registry<Services>();
    const calls: string[] = [];
    const initializers = new Map<boolean, Initializer<Services, 'message'>>([
      [
        true,
        (get) => {
          calls.push('enabled');
          return get('prefix') + ' on';
        },
      ],
      [
        false,
        () => {
          calls.push('disabled');
          return 'off';
        },
      ],
    ]);
    let enabled = false;
    registry.for('enabled').use(() => enabled);
    registry.for('prefix').use(() => 'light');
    registry
      .for('message')
      .use(conditional((get) => get('enabled'), initializers));

    expect(calls).to.deep.equal([]);
    expect(registry.get('message')).to.equal('off');
    expect(calls).to.deep.equal(['disabled']);

    enabled = true;
    expect(registry.get('message')).to.equal('light on');
    expect(calls).to.deep.equal(['disabled', 'enabled']);
  });
});
