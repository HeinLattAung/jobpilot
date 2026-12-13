import { htmlToText } from './html-to-text';

describe('htmlToText', () => {
  it('keeps paragraphs and lists readable', () => {
    expect(
      htmlToText(
        '<div><h3>You will</h3>\n<ul><li><p>Build APIs</p></li><li>Fix &amp; test</li></ul><p>Pay:&nbsp;&#8364;50<br>Remote</p></div>',
      ),
    ).toBe('You will\n- Build APIs\n- Fix & test\n\nPay: €50\nRemote');
  });

  it('drops scripts and odd entities', () => {
    expect(htmlToText('<script>alert("<p>x</p>")</script>Hi &#x0; &unknown; &#x1F600;')).toBe(
      'Hi &unknown; 😀',
    );
  });
});
