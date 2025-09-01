"use client";

import IridescentBackground from "../../components/iridescent-background";
import IridescentExamples from "../../components/iridescent-examples";

export default function IridescentDemoPage() {
  return (
    <div className="min-h-screen">
      {/* Full screen iridescent background */}
      <IridescentBackground 
        color={[0.5, 0.8, 1.0]} 
        speed={0.8} 
        amplitude={0.15}
        className="fixed inset-0 -z-10"
      />
      
      {/* Content overlay */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-8">
        <div className="text-center space-y-6">
          <h1 className="text-6xl font-bold text-white drop-shadow-2xl">
            Iridescent Background
          </h1>
          <p className="text-xl text-white/90 max-w-2xl mx-auto">
            Move your mouse around to interact with this beautiful WebGL-powered iridescent background.
            The colors shift and flow based on your mouse position and time.
          </p>
          
          <div className="flex gap-4 justify-center mt-8">
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 text-white">
              <h3 className="font-semibold">Features</h3>
              <ul className="text-sm space-y-1 mt-2">
                <li>• Real-time WebGL rendering</li>
                <li>• Mouse interaction</li>
                <li>• Customizable colors & speed</li>
                <li>• Responsive design</li>
              </ul>
            </div>
            
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 text-white">
              <h3 className="font-semibold">Props</h3>
              <ul className="text-sm space-y-1 mt-2">
                <li>• color: [r, g, b]</li>
                <li>• speed: animation speed</li>
                <li>• amplitude: mouse effect</li>
                <li>• mouseReact: enable/disable</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      
      {/* Examples section */}
      <div className="relative z-10 bg-white/10 backdrop-blur-sm rounded-2xl mx-8 mb-8">
        <IridescentExamples />
      </div>
    </div>
  );
}
