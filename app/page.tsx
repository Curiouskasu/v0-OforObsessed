"use client"

import { useEffect, useRef } from "react"

export default function SpherePage() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Dynamically import p5.js to avoid SSR issues
    import("p5").then((p5Module) => {
      const p5 = p5Module.default

      let img1: any, img2: any
      let rotationX = 0
      let rotationY = 0
      let targetRotationX = 0
      let targetRotationY = 0
      const sphereRadius = 300 // Reduced sphere radius for better outside view

      const sketch = (p: any) => {
        p.preload = () => {
          // Create example images with placeholder URLs
          img1 = p.loadImage("/colorful-geometric-pattern.png")
          img2 = p.loadImage("/abstract-mountain-landscape.png")
        }

        p.setup = () => {
          p.createCanvas(p.windowWidth, p.windowHeight, p.WEBGL)
          p.textureMode(p.NORMAL)
        }

        p.draw = () => {
          p.background(20, 20, 30)

          // Smooth rotation interpolation
          rotationX = p.lerp(rotationX, targetRotationX, 0.05)
          rotationY = p.lerp(rotationY, targetRotationY, 0.05)

          // Camera is positioned far enough to see the sphere curvature
          p.camera(0, 0, 600, 0, 0, 0, 0, 1, 0)

          p.perspective(p.PI / 2.5, p.width / p.height, 0.1, 2000)

          // Apply mouse-controlled rotation to the sphere
          p.rotateX(rotationX)
          p.rotateY(rotationY)

          p.ambientLight(80)
          p.directionalLight(255, 255, 255, -0.5, 0.5, -1)

          // Create the main white sphere
          p.push()
          p.fill(255, 255, 255)
          p.noStroke()
          p.sphere(sphereRadius, 64, 64)
          p.pop()

          // Project first image onto sphere
          p.push()
          p.rotateY(p.PI / 3) // Offset position
          p.texture(img1)
          p.noStroke()
          p.sphere(sphereRadius + 0.5, 32, 32)
          p.pop()

          // Project second image onto sphere
          p.push()
          p.rotateY(-p.PI / 3) // Opposite offset position
          p.rotateX(p.PI / 4)
          p.texture(img2)
          p.noStroke()
          p.sphere(sphereRadius + 1, 32, 32)
          p.pop()
        }

        p.mouseMoved = () => {
          if (p.mouseX >= 0 && p.mouseX <= p.width && p.mouseY >= 0 && p.mouseY <= p.height) {
            // Calculate mouse position relative to center
            const centerX = p.width / 2
            const centerY = p.height / 2

            const mouseXFromCenter = (p.mouseX - centerX) / centerX
            const mouseYFromCenter = (p.mouseY - centerY) / centerY

            // Set target rotations for sphere rolling effect
            targetRotationY = mouseXFromCenter * p.PI * 0.8
            targetRotationX = -mouseYFromCenter * p.PI * 0.8
          }
        }

        p.windowResized = () => {
          p.resizeCanvas(p.windowWidth, p.windowHeight)
        }
      }

      // Create p5 instance
      const p5Instance = new p5(sketch, containerRef.current!)

      // Cleanup function
      return () => {
        p5Instance.remove()
      }
    })
  }, [])

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gray-900">
      <div ref={containerRef} className="w-full h-full" />

      {/* Instructions overlay */}
      <div className="absolute top-4 left-4 text-white bg-black/50 p-4 rounded-lg backdrop-blur-sm">
        <h2 className="text-lg font-bold mb-2">3D Sphere Projection</h2>
        <p className="text-sm opacity-80">Move your mouse to roll the sphere surface</p>
        <p className="text-sm opacity-80">View from outside - center undistorted, edges curved</p>
      </div>

      {/* Center crosshair for reference */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        <div className="w-4 h-4 border border-white/30 rounded-full"></div>
        <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-white/50 rounded-full transform -translate-x-1/2 -translate-y-1/2"></div>
      </div>
    </div>
  )
}
