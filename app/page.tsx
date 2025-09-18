"use client"

import { useEffect, useRef } from "react"

export default function SpherePage() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Dynamically import p5.js to avoid SSR issues
    import("p5").then((p5Module) => {
      const p5 = p5Module.default

      let uploadedImg: any
      let rotationX = 0
      let rotationY = 0
      let targetRotationX = 0
      let targetRotationY = 0
      const sphereRadius = 300

      const sketch = (p: any) => {
        p.preload = () => {
          uploadedImg = p.loadImage("/uploaded-image.jpeg")
        }

        p.setup = () => {
          p.createCanvas(p.windowWidth, p.windowHeight, p.WEBGL)
          p.textureMode(p.NORMAL)
        }

        p.draw = () => {
          p.background(255, 255, 255)

          rotationX = p.lerp(rotationX, targetRotationX, 0.05)
          rotationY = p.lerp(rotationY, targetRotationY, 0.05)

          p.camera(0, 0, 600, 0, 0, 0, 0, 1, 0)
          p.perspective(p.PI / 2.5, p.width / p.height, 0.1, 2000)

          p.rotateX(rotationX)
          p.rotateY(rotationY)

          p.ambientLight(80)
          p.directionalLight(255, 255, 255, -0.5, 0.5, -1)

          p.push()
          p.fill(246, 151, 140) // #f6978c color
          p.noStroke()
          p.sphere(sphereRadius, 64, 64)
          p.pop()

          p.push()
          p.texture(uploadedImg)
          p.noStroke()
          p.sphere(sphereRadius + 0.5, 64, 64)
          p.pop()
        }

        p.mouseMoved = () => {
          if (p.mouseX >= 0 && p.mouseX <= p.width && p.mouseY >= 0 && p.mouseY <= p.height) {
            const centerX = p.width / 2
            const centerY = p.height / 2

            const mouseXFromCenter = (p.mouseX - centerX) / centerX
            const mouseYFromCenter = (p.mouseY - centerY) / centerY

            targetRotationY = mouseXFromCenter * p.PI * 0.8
            targetRotationX = -mouseYFromCenter * p.PI * 0.8
          }
        }

        p.windowResized = () => {
          p.resizeCanvas(p.windowWidth, p.windowHeight)
        }
      }

      const p5Instance = new p5(sketch, containerRef.current!)

      return () => {
        p5Instance.remove()
      }
    })
  }, []) // Removed cutting state dependencies

  return (
    <div className="relative w-full h-screen overflow-hidden bg-white">
      <div ref={containerRef} className="w-full h-full" />
    </div>
  )
}
