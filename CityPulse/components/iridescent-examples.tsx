"use client";

import IridescentBackground from "./iridescent-background";

export default function IridescentExamples() {
  return (
    <div className="space-y-8 p-6">
      <h2 className="text-2xl font-bold text-center mb-8">Iridescent Background Variations</h2>
      
      {/* Example 1: Blue theme */}
      <div className="relative h-64 rounded-lg overflow-hidden">
        <IridescentBackground 
          color={[0.2, 0.4, 0.8]} 
          speed={0.6} 
          amplitude={0.12}
          className="w-full h-full"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 text-white">
            <h3 className="font-semibold">Blue Theme</h3>
            <p className="text-sm">color: [0.2, 0.4, 0.8], speed: 0.6</p>
          </div>
        </div>
      </div>

      {/* Example 2: Purple theme */}
      <div className="relative h-64 rounded-lg overflow-hidden">
        <IridescentBackground 
          color={[0.8, 0.3, 0.9]} 
          speed={1.2} 
          amplitude={0.18}
          className="w-full h-full"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 text-white">
            <h3 className="font-semibold">Purple Theme</h3>
            <p className="text-sm">color: [0.8, 0.3, 0.9], speed: 1.2</p>
          </div>
        </div>
      </div>

      {/* Example 3: Green theme */}
      <div className="relative h-64 rounded-lg overflow-hidden">
        <IridescentBackground 
          color={[0.3, 0.8, 0.4]} 
          speed={0.4} 
          amplitude={0.06}
          className="w-full h-full"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 text-white">
            <h3 className="font-semibold">Green Theme</h3>
            <p className="text-sm">color: [0.3, 0.8, 0.4], speed: 0.4</p>
          </div>
        </div>
      </div>

      {/* Example 4: Orange theme */}
      <div className="relative h-64 rounded-lg overflow-hidden">
        <IridescentBackground 
          color={[1.0, 0.6, 0.2]} 
          speed={0.8} 
          amplitude={0.15}
          className="w-full h-full"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 text-white">
            <h3 className="font-semibold">Orange Theme</h3>
            <p className="text-sm">color: [1.0, 0.6, 0.2], speed: 0.8</p>
          </div>
        </div>
      </div>
    </div>
  );
}
