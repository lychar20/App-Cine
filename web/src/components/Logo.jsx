export default function Logo({ size = 80 }) {
  const supSize = Math.round(size * 0.20);
  const supTop = Math.round(size * 0.22);
  const supLeft = Math.round(size * 0.06);

  const gradientStyle = {
    background: 'linear-gradient(145deg, #A8DDB5 0%, #6BBF8A 50%, #4FA870 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    filter: 'drop-shadow(1px 3px 3px rgba(60,120,80,0.35))',
  };

  const blueGradientStyle = {
    background: 'linear-gradient(145deg, #7BAEE8 0%, #4A7CC7 50%, #2E5FA3 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    filter: 'drop-shadow(1px 3px 3px rgba(40,80,160,0.35))',
  };

  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      <span style={{ fontSize: size, fontWeight: 900, lineHeight: 1.07, ...blueGradientStyle }}>J</span>
      <div style={{ position: 'relative' }}>
        <span style={{
          position: 'absolute', top: supTop, left: supLeft,
          fontSize: supSize, fontWeight: 'bold', zIndex: 1,
          background: 'linear-gradient(145deg, #A8DDB5, #4FA870)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>2</span>
        <span style={{ fontSize: size, fontWeight: 900, lineHeight: 1.07, ...gradientStyle }}>ım</span>
      </div>
    </div>
  );
}
