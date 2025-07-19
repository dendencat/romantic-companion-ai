import { AvatarConfig, Expression, AvatarStyle } from '../types/appearance.types';

// Color utilities
const adjustColor = (color: string, amount: number): string => {
  const clamp = (num: number) => Math.min(255, Math.max(0, num));
  const hex = color.replace('#', '');
  const r = clamp(parseInt(hex.substr(0, 2), 16) + amount);
  const g = clamp(parseInt(hex.substr(2, 2), 16) + amount);
  const b = clamp(parseInt(hex.substr(4, 2), 16) + amount);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
};

// Style-specific rendering parameters
const styleParams: Record<AvatarStyle, any> = {
  realistic: {
    strokeWidth: 1,
    detailLevel: 'high',
    shading: true,
    outlines: false,
  },
  anime: {
    strokeWidth: 2,
    detailLevel: 'medium',
    shading: true,
    outlines: true,
    eyeSize: 1.3,
  },
  cartoon: {
    strokeWidth: 3,
    detailLevel: 'low',
    shading: false,
    outlines: true,
  },
  minimalist: {
    strokeWidth: 2,
    detailLevel: 'minimal',
    shading: false,
    outlines: true,
  },
  artistic: {
    strokeWidth: 'variable',
    detailLevel: 'high',
    shading: true,
    outlines: false,
  },
  pixel: {
    strokeWidth: 0,
    detailLevel: 'pixel',
    shading: false,
    outlines: false,
  },
  watercolor: {
    strokeWidth: 0,
    detailLevel: 'medium',
    shading: true,
    outlines: false,
    opacity: 0.8,
  },
  sketch: {
    strokeWidth: 'variable',
    detailLevel: 'medium',
    shading: false,
    outlines: true,
    roughness: true,
  },
};

// SVG Generation
export const generateAvatarSVG = (config: AvatarConfig, expression?: Expression): string => {
  const style = styleParams[config.style];
  const currentExpression = expression || config.expressions.default;
  
  // Base SVG structure
  const svg = `
    <svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
      <defs>
        ${generateGradients(config)}
        ${generateFilters(config.style)}
      </defs>
      
      <g id="avatar-base">
        ${renderBackground(config)}
        ${renderBody(config, style)}
        ${renderClothing(config, style)}
        ${renderHead(config, style)}
        ${renderHair(config, style, 'back')}
        ${renderFace(config, style, currentExpression)}
        ${renderHair(config, style, 'front')}
        ${renderAccessories(config, style)}
        ${renderUniqueFeatures(config, style)}
      </g>
    </svg>
  `;
  
  return svg;
};

// Generate gradients for shading
const generateGradients = (config: AvatarConfig): string => {
  return `
    <linearGradient id="skinGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${adjustColor(config.base.skinTone, 20)};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${adjustColor(config.base.skinTone, -20)};stop-opacity:1" />
    </linearGradient>
    
    <radialGradient id="blushGradient">
      <stop offset="0%" style="stop-color:#FFB6C1;stop-opacity:0.5" />
      <stop offset="100%" style="stop-color:#FFB6C1;stop-opacity:0" />
    </radialGradient>
    
    <linearGradient id="hairGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${adjustColor(config.hair.color, 30)};stop-opacity:1" />
      <stop offset="50%" style="stop-color:${config.hair.color};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${adjustColor(config.hair.color, -30)};stop-opacity:1" />
    </linearGradient>
  `;
};

// Generate style-specific filters
const generateFilters = (style: AvatarStyle): string => {
  switch (style) {
    case 'watercolor':
      return `
        <filter id="watercolor">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="5" result="turbulence"/>
          <feColorMatrix in="turbulence" type="saturate" values="0.2" result="desaturated"/>
          <feGaussianBlur in="SourceGraphic" stdDeviation="1" result="blur"/>
          <feComposite in="desaturated" in2="blur" operator="multiply"/>
        </filter>
      `;
    case 'sketch':
      return `
        <filter id="sketch">
          <feTurbulence type="turbulence" baseFrequency="0.02" numOctaves="5" result="turbulence"/>
          <feDisplacementMap in2="turbulence" in="SourceGraphic" scale="1" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      `;
    default:
      return '';
  }
};

// Render background elements
const renderBackground = (config: AvatarConfig): string => {
  return ''; // Background handled by container
};

// Render body shape
const renderBody = (config: AvatarConfig, style: any): string => {
  const bodyWidth = config.base.bodyType === 'slim' ? 120 : 
                    config.base.bodyType === 'athletic' ? 140 :
                    config.base.bodyType === 'curvy' ? 160 : 150;
  
  return `
    <ellipse
      cx="200"
      cy="350"
      rx="${bodyWidth}"
      ry="80"
      fill="${config.base.skinTone}"
      stroke="${style.outlines ? '#000' : 'none'}"
      stroke-width="${style.strokeWidth}"
      opacity="${style.opacity || 1}"
    />
  `;
};

// Render clothing
const renderClothing = (config: AvatarConfig, style: any): string => {
  return `
    <g id="clothing">
      <path
        d="M 120 320 Q 200 300 280 320 L 280 400 L 120 400 Z"
        fill="${config.clothing.top.color}"
        stroke="${style.outlines ? '#000' : 'none'}"
        stroke-width="${style.strokeWidth}"
      />
    </g>
  `;
};

// Render head shape
const renderHead = (config: AvatarConfig, style: any): string => {
  let headPath = '';
  
  switch (config.base.faceShape) {
    case 'oval':
      headPath = 'M 200 100 Q 250 100 270 150 Q 270 220 200 250 Q 130 220 130 150 Q 150 100 200 100';
      break;
    case 'round':
      headPath = 'M 200 100 A 70 75 0 1 1 199.9 100';
      break;
    case 'square':
      headPath = 'M 140 110 L 260 110 L 260 230 Q 200 250 140 230 Z';
      break;
    case 'heart':
      headPath = 'M 200 100 Q 250 100 270 140 Q 270 220 200 250 Q 130 220 130 140 Q 150 100 200 100';
      break;
    default:
      headPath = 'M 200 100 Q 250 100 270 150 Q 270 220 200 250 Q 130 220 130 150 Q 150 100 200 100';
  }
  
  return `
    <path
      d="${headPath}"
      fill="${style.shading ? 'url(#skinGradient)' : config.base.skinTone}"
      stroke="${style.outlines ? '#000' : 'none'}"
      stroke-width="${style.strokeWidth}"
      filter="${style.filter || ''}"
    />
  `;
};

// Render hair (back and front layers)
const renderHair = (config: AvatarConfig, style: any, layer: 'back' | 'front'): string => {
  if (layer === 'back' && config.hair.style === 'long_flowing') {
    return `
      <path
        d="M 150 100 Q 100 120 90 200 Q 95 280 120 320 L 130 300 Q 140 200 160 120 Q 200 100 240 120 Q 260 200 270 300 L 280 320 Q 305 280 310 200 Q 300 120 250 100 Q 200 80 150 100"
        fill="${style.shading ? 'url(#hairGradient)' : config.hair.color}"
        stroke="${style.outlines ? '#000' : 'none'}"
        stroke-width="${style.strokeWidth}"
        opacity="0.9"
      />
    `;
  }
  
  if (layer === 'front') {
    let hairPath = '';
    
    switch (config.hair.style) {
      case 'short':
        hairPath = 'M 140 120 Q 200 90 260 120 Q 270 140 260 150 L 140 150 Q 130 140 140 120';
        break;
      case 'bob':
        hairPath = 'M 130 120 Q 200 80 270 120 Q 280 180 270 200 Q 200 210 130 200 Q 120 180 130 120';
        break;
      case 'ponytail':
        hairPath = 'M 140 120 Q 200 90 260 120 Q 270 140 260 150 L 140 150 Q 130 140 140 120';
        break;
      case 'long_flowing':
        hairPath = 'M 130 110 Q 200 80 270 110 Q 275 130 270 140 Q 200 120 130 140 Q 125 130 130 110';
        break;
      default:
        hairPath = 'M 140 120 Q 200 90 260 120 Q 270 140 260 150 L 140 150 Q 130 140 140 120';
    }
    
    return `
      <path
        d="${hairPath}"
        fill="${style.shading ? 'url(#hairGradient)' : config.hair.color}"
        stroke="${style.outlines ? '#000' : 'none'}"
        stroke-width="${style.strokeWidth}"
      />
      ${config.hair.highlights ? `
        <path
          d="${hairPath}"
          fill="${config.hair.highlights}"
          opacity="0.3"
          style="mix-blend-mode: screen"
        />
      ` : ''}
    `;
  }
  
  return '';
};

// Render facial features
const renderFace = (config: AvatarConfig, style: any, expression: Expression): string => {
  return `
    <g id="face">
      ${renderEyes(config, style, expression)}
      ${renderNose(config, style)}
      ${renderMouth(config, style, expression)}
      ${renderEyebrows(config, style, expression)}
      ${expression.blush || config.face.blush ? renderBlush(config, style) : ''}
    </g>
  `;
};

// Render eyes with expression
const renderEyes = (config: AvatarConfig, style: any, expression: Expression): string => {
  const eyeSize = config.eyes.size === 'small' ? 15 :
                  config.eyes.size === 'large' ? 25 : 20;
  const eyeScale = style.eyeSize || 1;
  const actualSize = eyeSize * eyeScale;
  
  let leftEyePath = '';
  let rightEyePath = '';
  
  switch (expression.eyes) {
    case 'happy':
      leftEyePath = `M 160 160 Q 170 150 180 160`;
      rightEyePath = `M 220 160 Q 230 150 240 160`;
      break;
    case 'sad':
      leftEyePath = `M 160 155 Q 170 165 180 155`;
      rightEyePath = `M 220 155 Q 230 165 240 155`;
      break;
    case 'flirty':
      leftEyePath = `M 160 160 Q 170 155 180 160`;
      rightEyePath = `M 225 160 Q 230 165 235 160`; // Wink
      break;
    default:
      leftEyePath = '';
      rightEyePath = '';
  }
  
  return `
    <g class="avatar-eyes">
      ${leftEyePath ? `
        <path d="${leftEyePath}" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round"/>
      ` : `
        <ellipse cx="170" cy="160" rx="${actualSize}" ry="${actualSize * 0.8}" fill="#fff" stroke="#000" stroke-width="${style.strokeWidth}"/>
        <circle cx="170" cy="160" r="${actualSize * 0.5}" fill="${config.eyes.color}"/>
        <circle cx="173" cy="157" r="${actualSize * 0.2}" fill="#000"/>
        <circle cx="175" cy="155" r="${actualSize * 0.1}" fill="#fff"/>
      `}
      
      ${rightEyePath ? `
        <path d="${rightEyePath}" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round"/>
      ` : `
        <ellipse cx="230" cy="160" rx="${actualSize}" ry="${actualSize * 0.8}" fill="#fff" stroke="#000" stroke-width="${style.strokeWidth}"/>
        <circle cx="230" cy="160" r="${actualSize * 0.5}" fill="${config.eyes.color}"/>
        <circle cx="227" cy="157" r="${actualSize * 0.2}" fill="#000"/>
        <circle cx="225" cy="155" r="${actualSize * 0.1}" fill="#fff"/>
      `}
    </g>
  `;
};

// Render nose
const renderNose = (config: AvatarConfig, style: any): string => {
  if (style.detailLevel === 'minimal') {
    return `<circle cx="200" cy="180" r="2" fill="${adjustColor(config.base.skinTone, -20)}"/>`;
  }
  
  let nosePath = '';
  switch (config.face.nose) {
    case 'button':
      nosePath = 'M 195 175 Q 200 185 205 175';
      break;
    case 'straight':
      nosePath = 'M 200 170 L 200 185 M 195 185 Q 200 190 205 185';
      break;
    case 'upturned':
      nosePath = 'M 195 180 Q 200 175 205 180';
      break;
    default:
      nosePath = 'M 195 180 Q 200 185 205 180';
  }
  
  return `
    <path
      d="${nosePath}"
      fill="none"
      stroke="${adjustColor(config.base.skinTone, -30)}"
      stroke-width="${style.strokeWidth}"
      stroke-linecap="round"
    />
  `;
};

// Render mouth with expression
const renderMouth = (config: AvatarConfig, style: any, expression: Expression): string => {
  let mouthPath = '';
  let mouthFill = 'none';
  
  switch (expression.mouth) {
    case 'smile':
      mouthPath = 'M 180 210 Q 200 220 220 210';
      break;
    case 'grin':
      mouthPath = 'M 170 210 Q 200 230 230 210';
      mouthFill = '#fff';
      break;
    case 'frown':
      mouthPath = 'M 180 220 Q 200 210 220 220';
      break;
    case 'pout':
      mouthPath = 'M 190 215 Q 200 220 210 215 Q 200 225 190 215';
      mouthFill = config.face.lips.color;
      break;
    case 'kiss':
      mouthPath = 'M 195 215 Q 200 210 205 215 Q 200 220 195 215';
      mouthFill = config.face.lips.color;
      break;
    default:
      mouthPath = 'M 185 215 L 215 215';
  }
  
  return `
    <path
      d="${mouthPath}"
      fill="${mouthFill}"
      stroke="${config.face.lips.color}"
      stroke-width="${style.strokeWidth + 1}"
      stroke-linecap="round"
    />
    ${config.face.lips.gloss && mouthFill !== 'none' ? `
      <ellipse cx="200" cy="217" rx="10" ry="3" fill="#fff" opacity="0.3"/>
    ` : ''}
  `;
};

// Render eyebrows with expression
const renderEyebrows = (config: AvatarConfig, style: any, expression: Expression): string => {
  let leftBrowPath = '';
  let rightBrowPath = '';
  
  switch (expression.eyebrows) {
    case 'raised':
      leftBrowPath = 'M 155 135 Q 170 130 185 135';
      rightBrowPath = 'M 215 135 Q 230 130 245 135';
      break;
    case 'furrowed':
      leftBrowPath = 'M 155 145 Q 170 140 185 145';
      rightBrowPath = 'M 215 145 Q 230 140 245 145';
      break;
    case 'concerned':
      leftBrowPath = 'M 155 140 Q 170 135 185 145';
      rightBrowPath = 'M 215 145 Q 230 135 245 140';
      break;
    default:
      leftBrowPath = 'M 155 140 Q 170 135 185 140';
      rightBrowPath = 'M 215 140 Q 230 135 245 140';
  }
  
  const browColor = adjustColor(config.hair.color, -40);
  
  return `
    <path d="${leftBrowPath}" fill="none" stroke="${browColor}" stroke-width="${style.strokeWidth + 1}" stroke-linecap="round"/>
    <path d="${rightBrowPath}" fill="none" stroke="${browColor}" stroke-width="${style.strokeWidth + 1}" stroke-linecap="round"/>
  `;
};

// Render blush
const renderBlush = (config: AvatarConfig, style: any): string => {
  const blushIntensity = config.face.blush?.intensity || 50;
  const blushColor = config.face.blush?.color || '#FFB6C1';
  
  return `
    <ellipse cx="140" cy="190" rx="25" ry="15" fill="${blushColor}" opacity="${blushIntensity / 200}"/>
    <ellipse cx="260" cy="190" rx="25" ry="15" fill="${blushColor}" opacity="${blushIntensity / 200}"/>
  `;
};

// Render accessories
const renderAccessories = (config: AvatarConfig, style: any): string => {
  let accessories = '';
  
  config.accessories.forEach(accessory => {
    switch (accessory.type) {
      case 'glasses':
        accessories += `
          <g id="glasses">
            <circle cx="170" cy="160" r="30" fill="none" stroke="${accessory.color}" stroke-width="3"/>
            <circle cx="230" cy="160" r="30" fill="none" stroke="${accessory.color}" stroke-width="3"/>
            <path d="M 200 160 L 200 160" stroke="${accessory.color}" stroke-width="3"/>
            <path d="M 140 160 L 120 155" stroke="${accessory.color}" stroke-width="3"/>
            <path d="M 260 160 L 280 155" stroke="${accessory.color}" stroke-width="3"/>
          </g>
        `;
        break;
      case 'earrings':
        accessories += `
          <circle cx="120" cy="180" r="5" fill="${accessory.color}" stroke="#000" stroke-width="1"/>
          <circle cx="280" cy="180" r="5" fill="${accessory.color}" stroke="#000" stroke-width="1"/>
        `;
        break;
      case 'necklace':
        accessories += `
          <path d="M 150 250 Q 200 260 250 250" fill="none" stroke="${accessory.color}" stroke-width="2"/>
          <circle cx="200" cy="260" r="8" fill="${accessory.color}" stroke="#000" stroke-width="1"/>
        `;
        break;
    }
  });
  
  return accessories;
};

// Render unique features
const renderUniqueFeatures = (config: AvatarConfig, style: any): string => {
  let features = '';
  
  // Freckles
  if (config.base.complexion === 'freckled') {
    features += `
      <circle cx="160" cy="170" r="1" fill="#8B4513" opacity="0.5"/>
      <circle cx="170" cy="175" r="1" fill="#8B4513" opacity="0.5"/>
      <circle cx="180" cy="172" r="1" fill="#8B4513" opacity="0.5"/>
      <circle cx="220" cy="175" r="1" fill="#8B4513" opacity="0.5"/>
      <circle cx="230" cy="170" r="1" fill="#8B4513" opacity="0.5"/>
      <circle cx="240" cy="173" r="1" fill="#8B4513" opacity="0.5"/>
    `;
  }
  
  // Beauty marks
  config.uniqueFeatures.birthmarks.forEach(mark => {
    if (mark.location === 'face') {
      features += `<circle cx="240" cy="190" r="2" fill="${mark.color}"/>`;
    }
  });
  
  return features;
};