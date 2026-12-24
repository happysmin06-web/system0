import numpy as np
def hexc(h): return np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float64)/255
def bgg(W,H):
    # CSS --bgg 를 그대로 계산(디더 없이): 선형 + 보라 타원 + 분홍 타원(위에 놓인 순서대로 덮기)
    y,x=np.mgrid[0:H,0:W].astype(np.float64);x=(x+.5)/W;y=(y+.5)/H
    a,b,c=hexc('#3A2F84'),hexc('#2D2468'),hexc('#241D58')
    t=y[...,None];img=np.where(t<.46,a+(b-a)*(t/.46),b+(c-b)*((t-.46)/.54))
    def rad(cx,cy,rx,ry,col,alpha,stop):
        d=np.sqrt(((x-cx)*W/(rx*W))**2+((y-cy)*H/(ry*H))**2)
        return np.clip(alpha*(1-d/stop),0,1)[...,None],hexc(col)
    for cx,cy,rx,ry,col,al in ((0,0,1.0,0.5,'#6E5AE6',.42),(1,0,1.1,0.48,'#C45A9E',.32)):
        A,C=rad(cx,cy,rx,ry,col,al,.64);img=img*(1-A)+C*A
    return img
